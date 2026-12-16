An app for students that keeps books, films and classes in one place instead of three separate apps, and colours every day on a year calendar based on what you did that day.

# Kuytu

**Live:** https://tuana0410.github.io/kuytu (also on https://kuytu.vercel.app)

![Home page](docs/screenshots/ana-sayfa.png)

## What's inside

| Section | What it does |
|---|---|
| **Home – Year calendar** | One square for every day: green for days you read, blue for days you added a film or series, orange for days you finished a class task. If you did more than one on the same day, the square is split between the colours. Shows the last 13 weeks or the whole year. Clicking a day opens it in the planner. You don't enter anything extra, it fills itself from the other sections. |
| **Library** | Books sit on shelves with spines made from their covers, and some face forward. Hovering shows the cover, rating and status. You can create your own shelves, drag books between them and switch between spine and cover view. Each book has its own page with a rating, page notes, quotes and a review. Also shows reading progress, a reading streak and a yearly goal. |
| **Watchlist (İzlence)** | Films and series are lined up on a shelf as DVDs, and the poster of the one you pick plays on a TV. Next to it you see its number, rating, the date you added it and your comment. The remote moves to the previous or next title. Custom DVD shelves with drag and drop. |
| **Planner (Ajanda)** | **Overview:** this week's tasks, overdue ones, upcoming deadlines (with class, due date and priority) and an exam countdown. **Week:** an hourly timetable from 08:00 to 22:00; enter class hours once and they repeat every week. **Month:** a monthly calendar. **Day:** daily to-dos. There are also an exam week view and notes per class. |
| **Letters** | Write a letter to your future self and pick an opening date. It stays locked until that day. |
| **Note** | An anonymous message box (Web3Forms). It doesn't ask for a name or email. |

The mascot is **Damla**, an ink drop who reads books. She waves in the header and sits next to the TV in the watchlist.

### Search by title (no API key needed)
- **Books:** Google Books + Open Library, for the cover, author and page count.
- **Films:** iTunes Search API, for the poster and year.
- **Series:** TVmaze, for the poster and genre.

If search doesn't work, everything can also be entered by hand.

### What makes it different
Similar apps track only books, only films or only classes. Kuytu keeps all three in one place and shows them together on the year calendar, mixing the colours of the things you did on the same day. Letters can't be opened before their date. No account or server is needed.

## Screenshots

*(The covers and posters in these screenshots are test images.)*

| Library | Watchlist |
|---|---|
| ![](docs/screenshots/kitaplik.png) | ![](docs/screenshots/izlence.png) |

| Planner – overview | Planner – weekly timetable |
|---|---|
| ![](docs/screenshots/ajanda-ozet.png) | ![](docs/screenshots/ajanda-hafta.png) |

![Phone](docs/screenshots/telefon.png)

## Setup

```bash
git clone https://github.com/tuana0410/kuytu.git
cd kuytu
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

No login and no demo account: open it and start using it.

## Technical notes

- React 19 + TypeScript + Vite, no UI library. The font is Outfit (`@fontsource/outfit`, bundled with the project).
- All data is stored in the browser's `localStorage` and is never sent to a server. If the browser data is cleared, the data is gone too.
- Letters are stored encoded so they can't be read at a glance. This is **not encryption**: someone who knows the developer tools can read them.
- The anonymous message box uses [Web3Forms](https://web3forms.com). Its access key is meant to be public, so it lives in `src/components/AnonMessage.tsx`. There are no other API keys, so there is no `.env.example`.
- Empty or invalid input (an empty title, an invalid year or page number, an opening date in the past, a class that ends before it starts) doesn't crash the app; it shows an error message that explains the problem.

Comparison with similar projects: [docs/karsilastirma.md](docs/karsilastirma.md)

## License
MIT
