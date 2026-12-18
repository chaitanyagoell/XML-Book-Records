# PageTurner — XML Book Records

A beginner-friendly, multi-page book catalogue built with HTML, CSS, JavaScript and XML.

## Files
- `index.html` — home page and total book count
- `catalogue.html` — searchable and filterable book table
- `book.html` — selected book detail page
- `structure.html` — XML structure and data rules
- `books.xml` — sample book records
- `style.css` — shared styling
- `script.js` — XML loading, parsing, filtering and page interactions

## Run offline (recommended)
1. Install/open Visual Studio Code.
2. Open this project folder in VS Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. The website opens in your browser. It works without internet once the project files and extension are available locally.

Do not open the HTML file directly with `file://`. Browsers commonly block `fetch()` from reading the XML file that way. Use the local Live Server address instead.

## How it works
`script.js` fetches `books.xml`, parses the XML using `DOMParser`, converts each `<book>` node into a JavaScript object, and displays the data in the relevant page. The catalogue filters records by text, category, year and author. Selecting a row opens `book.html?id=B001` (or the selected ID).

## Sample data
The project contains eight sample records. You can add more `<book>` elements to `books.xml`. Give each record a unique `id` and include the required child elements.
