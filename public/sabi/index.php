<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#09151f">
<meta name="description" content="Tap one of 60 everyday questions to hear it spoken in Tagalog.">
<title>Sabi · Tagalog Phraseboard</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icons/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="stylesheet" href="sabi.css?v=7">
<script defer src="sabi.js?v=7"></script>
</head>
<body>
<main>
<header><h1>Sabi</h1><p>Tap a question to speak Tagalog.</p><p id="offline-status" role="status" hidden></p></header>
<?php
$questions = json_decode(file_get_contents(__DIR__ . '/questions.json'), true, 512, JSON_THROW_ON_ERROR);
$groups = [];
foreach ($questions as $question) {
    $groups[$question['group']][] = $question;
}
function escapeSabi(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}
?>
<nav class="groups" aria-label="Question groups">
<?php foreach ($groups as $group => $items): ?>
    <a href="#group-<?= escapeSabi($items[0]['id']) ?>"><?= escapeSabi($group) ?></a>
<?php endforeach; ?>
</nav>
<?php foreach ($groups as $group => $items): ?>
<section aria-labelledby="group-<?= escapeSabi($items[0]['id']) ?>">
    <h2 id="group-<?= escapeSabi($items[0]['id']) ?>"><?= escapeSabi($group) ?></h2>
    <div class="phrases">
    <?php foreach ($items as $question): ?>
        <button type="button" data-audio="audio/<?= escapeSabi($question['id']) ?>.wav?v=7" aria-pressed="false" aria-label="<?= escapeSabi($question['label'] . ' — ' . $question['english']) ?>" title="<?= escapeSabi($question['english']) ?>"><span aria-hidden="true">◖))</span><span><?= escapeSabi($question['label']) ?></span></button>
    <?php endforeach; ?>
    </div>
</section>
<?php endforeach; ?>
<p class="status" role="status"></p>
<p class="credits">Synthetic speech generated with VoxCPM2.</p>
</main>
</body>
</html>
