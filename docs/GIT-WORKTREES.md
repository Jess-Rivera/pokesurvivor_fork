# Git worktrees cheat sheet

How to work on two branches at the same time in this repo, merging locally from Git Bash (no pull requests).

## The idea

A worktree is a second folder attached to the same repo, with a different branch checked out. All the folders
share one `.git`, so a commit made in any folder is visible right away in all of them. No push or pull between them.

```
/c/dev/pokesurvivor_fork          -> main                    (main folder: merge and push only)
/c/dev/pokesurvivor_fork-167      -> feature/167-new-thing   (worktree)
/c/dev/pokesurvivor_fork-168      -> feature/168-other-thing (worktree)
```

The habit: keep the original folder permanently on `main`, and do every feature in its own worktree. Instead of
`git checkout` between branches, you `cd` between folders.

**Rule:** a branch can be checked out in only one folder at a time.

## Start a feature

```bash
cd /c/dev/pokesurvivor_fork
git worktree add -b feature/167-new-thing ../pokesurvivor_fork-167 main
cd ../pokesurvivor_fork-167
npm install
```

- `git worktree add` makes the new folder `../pokesurvivor_fork-167`.
- `-b feature/167-new-thing` creates that branch and checks it out in the new folder.
- `main` at the end is where the new branch starts.
- `npm install` is needed because each folder has its own `node_modules`.

For a branch that already exists, leave out `-b`:

```bash
git worktree add ../pokesurvivor_fork-fix feature/some-existing-branch
```

Work and commit in the new folder as usual. Open a separate terminal (and Claude Code session) there.

## How `git merge` works

`git merge X` means "bring the commits from branch X into the branch checked out in the folder I'm in."

```bash
cd /c/dev/pokesurvivor_fork-168      # this folder is on feature/168
git merge main                       # main's new commits go into feature/168
```

- **It changes the branch, not only the files.** The merge is a commit on the current branch (here `feature/168`),
  and the files in this folder update to match.
- **X stays as it was.** `git merge main` doesn't change `main`. Only the branch you're on moves.
- **Other folders aren't affected.** A worktree on a different branch only changes when you run a merge inside it.
- **Commit first.** If the folder has uncommitted edits, commit them before you merge. Git may refuse to merge, or
  the merge gets mixed up with your unfinished work.

To check where you are before merging, `git status -sb` shows the current branch on its first line.

## Merge a finished feature into main

```bash
cd /c/dev/pokesurvivor_fork          # the main folder
git status -sb                       # first line should say main
git merge feature/167-new-thing
node tools/check.js
git push origin main
```

- No `git checkout main` step: `main` is already checked out in this folder.
- The feature branch is already visible here (same repo), so no fetch or push is needed first.

## Catch another feature up with main

After a merge into main, bring that work into any feature that is still in progress:

```bash
cd /c/dev/pokesurvivor_fork-168
git merge main
```

- It's `main`, not `origin/main`, because the shared repo already has your local merge.
- Doing this after every merge keeps conflicts small. STATE.md, TODO.md, DEVLOG and the changelog are the usual
  conflict spots, because every slice edits them.

## Merge conflicts

```bash
git status                 # lists the conflicted files
# edit each file, keep what you want, delete the <<<<<<< ======= >>>>>>> markers
git add STATE.md           # mark each fixed file as resolved
git commit                 # finishes the merge
```

To give up and go back to how things were before the merge:

```bash
git merge --abort
```

## See and clean up worktrees

```bash
git worktree list                                # every folder and its branch
git worktree remove ../pokesurvivor_fork-167     # deletes the folder once the feature is merged
git branch -d feature/167-new-thing              # deletes the branch (refuses if it isn't merged)
git worktree prune                               # tidies up if a worktree folder was deleted by hand
```

Remove worktrees with `git worktree remove`, not by deleting the folder in Explorer.

## The whole cycle

```mermaid
flowchart LR
    M[Main folder on main] -->|git worktree add| F[Feature folder]
    F -->|commit, commit| F
    F -->|done| G[Main folder: git merge feature, git push]
    G -->|git merge main| O[Other feature folder catches up]
    G -->|git worktree remove| X[Feature folder gone]
```

## Things specific to this repo

| Thing | What happens |
|---|---|
| node_modules | Not shared. Run `npm install` once in each new worktree. |
| dev.html saves | Chrome most likely gives every `file://` page one shared localStorage, so dev.html in two folders probably uses the same save. Careful when a branch changes the save format. |
| Claude Code memory | Tied to the folder path, so a session in a worktree folder starts without this folder's memories. CLAUDE.md, hooks and agents live in the repo and carry over. |
| Amazon Quick | No change. It sees what is checked out and pushed. |
| The assistant | Can't create worktrees, merge or push (CLAUDE.md git rules). It gives you the commands to run. |
