# Upstream source and modification notices

The mathlib4 excerpts are taken unchanged from these files at commit
`788cec44311d33059c33a64c5c1f032cd6768c64`:

- `Mathlib/Data/List/Palindrome.lean`
- `Mathlib/Algebra/Group/Int/Even.lean`
- `Mathlib/Data/Fin/Fin2.lean`

The original file notices are:

- `Palindrome.lean`: “Copyright (c) 2020 Google LLC. All rights reserved. Released under Apache 2.0 license as described in the file LICENSE. Authors: Chris Wong”.
- `Even.lean`: “Copyright (c) 2016 Jeremy Avigad. All rights reserved. Released under Apache 2.0 license as described in the file LICENSE. Authors: Jeremy Avigad”.
- `Fin2.lean`: “Copyright (c) 2017 Mario Carneiro. All rights reserved. Released under Apache 2.0 license as described in the file LICENSE. Authors: Mario Carneiro”.

The full original files are retained in `vendor/mathlib4-basic/`. The selected
lines are not edited; CRLF line endings are normalized to LF when generating
lesson text.

The VS Code Lean 4 abbreviation table is retained unchanged in `vendor/`.
The generated alias list is a derived subset: ineligible expansions are
excluded and only symbols used by selected lessons are included.

Both upstream sources are pinned by commit and Git blob in
`sources.lock.json`; their license texts are included under `licenses/`.
