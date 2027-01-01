<?php /** @var array $faq pairs of question and answer */ ?>
<div class="faq"><?php foreach ($faq as [$question, $answer]): ?><details><summary><?= e($question) ?></summary><p><?= e($answer) ?></p></details><?php endforeach ?></div>
