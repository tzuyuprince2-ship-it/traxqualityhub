<?php
header('Content-Type: application/json');
header('Cache-Control: no-store');

$uploadDir = __DIR__ . '/uploads';
$metadataFile = __DIR__ . '/documents.json';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0775, true);
}
if (!file_exists($metadataFile)) {
    file_put_contents($metadataFile, json_encode([], JSON_PRETTY_PRINT));
}

function readDocuments($path) {
    $content = @file_get_contents($path);
    $documents = json_decode($content, true);
    return is_array($documents) ? $documents : [];
}

function writeDocuments($path, $documents) {
    file_put_contents($path, json_encode(array_values($documents), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    echo json_encode(readDocuments($metadataFile), JSON_UNESCAPED_SLASHES);
    exit;
}

if ($method === 'DELETE') {
    $body = json_decode(file_get_contents('php://input'), true);
    $id = is_array($body) ? ($body['id'] ?? '') : '';
    if ($id === '' && isset($_GET['id'])) {
        $id = $_GET['id'];
    }
    $documents = readDocuments($metadataFile);

    foreach ($documents as $index => $document) {
        if (($document['id'] ?? '') !== $id) {
            continue;
        }
        $filePath = __DIR__ . '/' . ($document['url'] ?? '');
        if (str_starts_with($document['url'] ?? '', 'uploads/') && is_file($filePath)) {
            unlink($filePath);
        }
        unset($documents[$index]);
        writeDocuments($metadataFile, $documents);
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(404);
    echo json_encode(['ok' => false, 'error' => 'Document not found']);
    exit;
}

if ($method === 'POST') {
    if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'File upload failed']);
        exit;
    }

    $file = $_FILES['file'];
    $allowedExtensions = ['pdf', 'doc', 'docx'];
    $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

    if (!in_array($extension, $allowedExtensions, true)) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'File format must be PDF, DOC, or DOCX']);
        exit;
    }
    if ($file['size'] > 100 * 1024 * 1024) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Maximum file size is 100 MB']);
        exit;
    }

    $title = trim($_POST['title'] ?? '');
    $category = trim($_POST['category'] ?? '');
    $description = trim($_POST['description'] ?? '');
    $submittedBy = trim($_POST['submittedBy'] ?? '');

    if ($title === '' || $category === '' || $description === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'error' => 'Name, category, and description are required']);
        exit;
    }

    $safeName = preg_replace('/[^A-Za-z0-9._-]/', '_', basename($file['name']));
    $storedName = bin2hex(random_bytes(8)) . '_' . $safeName;
    $target = $uploadDir . '/' . $storedName;

    if (!move_uploaded_file($file['tmp_name'], $target)) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'File could not be saved']);
        exit;
    }

    $documents = readDocuments($metadataFile);
    $document = [
        'id' => 'userdoc_' . time() . '_' . bin2hex(random_bytes(4)),
        'title' => $title,
        'category' => $category,
        'description' => $description,
        'url' => 'uploads/' . $storedName,
        'fileName' => $file['name'],
        'submittedBy' => $submittedBy,
        'uploadedAt' => date('c')
    ];
    array_unshift($documents, $document);
    writeDocuments($metadataFile, $documents);

    echo json_encode(['ok' => true, 'document' => $document], JSON_UNESCAPED_SLASHES);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
