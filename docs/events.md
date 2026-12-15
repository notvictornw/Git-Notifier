# Supported events

> 🇧🇷 [Português (Brasil)](pt-BR/events.md)

Git Notifier formats GitHub webhook events into Discord embeds (and a plain-text fallback for Telegram).

## Event map

| Event | Node handler | Notes |
|---|:---:|---|
| `ping` | yes | webhook verification |
| `push` | yes | commits/branch; enrichable via GitHub API |
| `pull_request` | yes | open/close/merge/etc.; enrichable |
| `pull_request_review` | yes | review state/body |
| `pull_request_review_comment` | yes | inline review comment |
| `issues` | yes | open/close/edit/etc.; enrichable |
| `issue_comment` | yes | issue/PR comment |
| `commit_comment` | yes | commit comment |
| `release` | yes | published/prerelease/draft |
| `create` | yes | branch/tag created |
| `delete` | yes | branch/tag deleted |
| `fork` | yes | repository forked |
| `star` / `watch` | yes | star/watch |
| `discussion` | yes | discussions |
| `discussion_comment` | yes | discussion comment |
| `workflow_run` | yes | CI workflow run |
| `workflow_job` | yes | CI workflow job |
| `deployment` | yes | deployment |
| `deployment_status` | yes | deployment status |
| `check_run` / `check_suite` / `status` | yes (Node) | checks/status |

The Cloudflare Worker routes the core event set above (ping/push/PR/issues/comments/release/create/delete/fork/discussion/workflow/deployment). Unknown events are acknowledged but not formatted.

## Per-repo event filters (Node server)

You can filter by event/action/branch/label/path/bot/draft under `repositories.<repo>.notifications` — see [configuration](configuration.md).
