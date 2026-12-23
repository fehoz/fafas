# fafas

Small JavaScript command that keeps a dated personal diary in one plain text file that you can search.

fafas - keep a dated personal diary log, in JavaScript

## Motivation

It is easy to assume this is solved. Keeping a diary or work log works only if adding an entry takes a few seconds. Dedicated journaling apps often lock writing into their own database or a subscription, and it may be hard to get it out years later. A plain text file avoids that, but typing dates by hand leads to mixed formats, and finding what you wrote on a given day means scrolling. Questions such as what happened this time last year, or how often you have been writing, are tedious to answer manually. The file should stay readable by any editor.

## Running it

```sh
node diary.mjs add "Planted peas."
```

It takes commands to add, show or search entries and prints them with their dates and times.

## What it catches

- Appends each entry under a date and time heading in a single readable text file.
- Searches entry text without regard to case, and shows entries for any chosen date.
- The onthisday command shows what you wrote on the same date in earlier years.
- Impossible dates are rejected, and statistics include entry, day, word and streak counts.

## Getting it

```sh
git clone https://github.com/fehoz/fafas
```

Single file, standard library only. Works on Node 20 or newer.

## Flags

| Option | Effect |
|---|---|
| `--file` | diary file |
| `--date` | date of the entry, or reference date for onthisday |

## Known gaps

- Entries are not encrypted.
- Editing an entry means opening the file yourself.

## Helping out

If it mis-reports something, attach the input; that is all I need.

## Sample output

```
saved 2026-03-14 16:54
2026-03-14 08:45
  Planted peas along the fence.
2026-03-14 16:54
  Planted peas.
```

## Choices made

One file, one job.

## Questions

**Why one file?**
So it can be vendored into a repo and reviewed in a few minutes.

**Why not use a bigger library?**
Use one if you already depend on it. This is for scripts and CI jobs where a single file is easier to audit.

**Does it work in pipelines?**
That is the main use. Check the exit code, or parse the output.

## History

- v0.1.0: initial release.

## Scope

fafas only handles this one job. Anything outside that, such as converting formats or fixing unrelated problems, is left to other tools so the output stays small and predictable.

## Status

Small and finished on purpose. Changes are made when an input shows a real problem.

## Reading the code

Start at the bottom of `diary.mjs`, where the options are read, then follow the calls upward. Names are plain and there is no hidden state.

## Reporting a problem

Include the exact command, the smallest input that shows it, what you expected and what you got. A short input is worth more than a long description.
