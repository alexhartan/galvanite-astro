# Case studies

Each case study is one Markdown file in `src/content/case-studies/`. The file name is the URL: `tobiko.md` becomes `/work/tobiko/`.

## Frontmatter

| Field               | Use                                                    |
| ------------------- | ------------------------------------------------------ |
| `title`             | Headline on the homepage card                          |
| `longHeadline`      | Headline at the top of the case study page             |
| `client`            | Client name, used in the page title                    |
| `summary`           | Paragraph under the page headline                      |
| `order`             | Position in the homepage carousel                      |
| `scope`             | List of services                                       |
| `image`, `imageAlt` | Square cover image (at least 900x900) and its alt text |
| `logo`              | Client logo, SVG                                       |
| `stats`             | One or more results shown on card hover                |

## Body

Everything under the frontmatter is the case study page body. Use any number of sections and images:

```md
## The challenge

Text.

![Alt text](../../assets/case-studies/tobiko/challenge.jpg)
```

Put images in `src/assets/case-studies/<slug>/`. They are optimized at build. A file with no body shows only the hero.
