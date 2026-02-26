/* Xcite Me! - Academic Citation Extractor */

// DOM Elements
const entryView = document.getElementById("entryView");
const twoPaneView = document.getElementById("twoPaneView");
const inputText = document.getElementById("inputText");
const xciteBtn = document.getElementById("xciteBtn");
const resetBtn = document.getElementById("resetBtn");
const highlightedText = document.getElementById("highlightedText");
const citationList = document.getElementById("citationList");

// Year pattern
const yearPattern = /(\d{4})/;

// Extract citations from text
function extractCitations(text) {
  const citations = [];
  const seen = new Map();

  // Pattern 1: Standard parentheses - (Author, Year) or (Author et al., Year)
  const standardPattern = /\(([^)]+?\d{4}[^)]*)\)/g;

  // Pattern 2: Possessive - Author's (Year) or Author and Author's (Year)
  // e.g., "Steele and Aronson's (1995)"
  const possessivePattern =
    /([A-Z][a-zA-Z'-]+(?:\s+(?:and|&|et\s+al\.?)\s+[A-Z][a-zA-Z'-]+)*)\s*'?s?\s*\((\d{4})\)/g;

  let match;

  // Match standard parentheses citations
  while ((match = standardPattern.exec(text)) !== null) {
    const citationStr = match[1].trim();

    // Extract year
    const yearMatch = citationStr.match(yearPattern);
    if (!yearMatch) continue;

    const year = parseInt(yearMatch[1], 10);
    if (year < 1000 || year > 2100) continue;

    // Normalize for duplicate detection
    const normalized = citationStr.toLowerCase().replace(/\s+/g, " ");

    if (!seen.has(normalized)) {
      const citation = {
        original: match[0],
        authorPart: citationStr
          .replace(yearMatch[0], "")
          .trim()
          .replace(/,\s*$/, ""),
        year: year,
        normalized: normalized,
        occurrences: [],
      };
      seen.set(normalized, citation);
      citations.push(citation);
    }

    // Track occurrence positions
    const citationObj = seen.get(normalized);
    citationObj.occurrences.push({
      index: match.index,
      length: match[0].length,
    });
  }

  // Match possessive citations (Author's (Year))
  while ((match = possessivePattern.exec(text)) !== null) {
    const authorPart = match[1].trim();
    const year = parseInt(match[2], 10);

    // Convert to standard format: "Steele and Aronson (1995)"
    const normalized = (authorPart + " " + year).toLowerCase();

    if (!seen.has(normalized)) {
      const citation = {
        original: match[0],
        authorPart: authorPart,
        year: year,
        normalized: normalized,
        occurrences: [],
      };
      seen.set(normalized, citation);
      citations.push(citation);
    }

    // Track occurrence positions
    const citationObj = seen.get(normalized);
    citationObj.occurrences.push({
      index: match.index,
      length: match[0].length,
    });
  }

  return citations;
}

// Sort citations alphabetically by first author, then by year
function sortCitations(citations) {
  return citations.sort((a, b) => {
    const authorA = getFirstAuthor(a.authorPart).toLowerCase();
    const authorB = getFirstAuthor(b.authorPart).toLowerCase();

    if (authorA < authorB) return -1;
    if (authorA > authorB) return 1;

    return a.year - b.year;
  });
}

// Get first author's last name
function getFirstAuthor(authorPart) {
  // Handle "et al." - use the main author
  let author = authorPart
    .replace(/\s*et\s+al\.?/i, "")
    .trim();

  // Handle multiple authors - take first
  const separators = ["&", ",", "and"];
  for (const sep of separators) {
    const idx = author.toLowerCase().indexOf(" " + sep + " ");
    if (idx !== -1) {
      author = author.substring(0, idx);
    }
  }

  // Take just the last name (first word, after trimming)
  author = author.trim().split(/\s+/)[0];
  author = author.replace(/,$/, "");

  return author || authorPart;
}

// Highlight citations in text
function highlightCitations(text, citations) {
  const offsets = [];

  // Collect all positions
  for (const citation of citations) {
    for (const occ of citation.occurrences) {
      offsets.push({
        start: occ.index,
        end: occ.index + occ.length,
        citation: citation,
      });
    }
  }

  // Sort by position (reverse to work from end)
  offsets.sort((a, b) => b.start - a.start);

  // Build highlighted HTML
  let html = "";
  let lastEnd = text.length;

  for (const offset of offsets) {
    // Add text before this citation
    if (offset.end < lastEnd) {
      html = escapeHtml(text.substring(offset.end, lastEnd)) + html;
    }

    // Add highlighted citation
    const citationText = escapeHtml(
      text.substring(offset.start, offset.end)
    );
    const dataKey = encodeURIComponent(offset.citation.normalized);
    html = `<span class="citation" data-citation="${dataKey}">${citationText}</span>` + html;

    lastEnd = offset.start;
  }

  // Add remaining text at the beginning
  if (lastEnd > 0) {
    html = escapeHtml(text.substring(0, lastEnd)) + html;
  }

  return html;
}

// Escape HTML special characters
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Create citation list item
function createCitationItem(citation, index) {
  const li = document.createElement("li");
  li.className = "citation-item";
  li.dataset.citation = encodeURIComponent(citation.normalized);

  const firstAuthor = getFirstAuthor(citation.authorPart);
  let displayAuthor = citation.authorPart;

  // Truncate if too long
  if (displayAuthor.length > 50) {
    displayAuthor = firstAuthor + " et al.";
  }

  li.innerHTML = `<span class="author">${escapeHtml(displayAuthor)}</span> <span class="year">(${citation.year})</span>`;

  li.addEventListener("click", () => selectCitation(citation));

  return li;
}

// Select a citation (when clicked in either pane)
function selectCitation(citation) {
  // Update left pane highlights
  document.querySelectorAll(".citation").forEach((el) => {
    el.classList.remove("selected");
    if (el.dataset.citation === encodeURIComponent(citation.normalized)) {
      el.classList.add("selected");
    }
  });

  // Update right pane selection
  document.querySelectorAll(".citation-item").forEach((el) => {
    el.classList.remove("active");
    if (el.dataset.citation === encodeURIComponent(citation.normalized)) {
      el.classList.add("active");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });
}

// Handle citation click in left pane
function handleCitationClick(e) {
  if (e.target.classList.contains("citation")) {
    const citationKey = decodeURIComponent(e.target.dataset.citation);

    // Find the citation object
    const citations = extractCitations(inputText.value);
    const sortedCitations = sortCitations(citations);

    const citation = sortedCitations.find(
      (c) => encodeURIComponent(c.normalized) === citationKey
    );

    if (citation) {
      selectCitation(citation);
    }
  }
}

// Process and display
function processCitations() {
  const text = inputText.value.trim();

  if (!text) {
    xciteBtn.disabled = true;
    return;
  }

  // Extract and sort citations
  const citations = extractCitations(text);
  const sortedCitations = sortCitations(citations);

  // Switch to two-pane view
  entryView.style.display = "none";
  twoPaneView.classList.add("active");

  // Highlight text
  highlightedText.innerHTML = highlightCitations(text, citations);

  // Build citation list
  citationList.innerHTML = "";

  if (sortedCitations.length === 0) {
    citationList.innerHTML = '<li class="no-citations">No citations found</li>';
  } else {
    sortedCitations.forEach((citation, index) => {
      const item = createCitationItem(citation, index);
      citationList.appendChild(item);
    });
  }
}

// Reset to entry view
function reset() {
  twoPaneView.classList.remove("active");
  entryView.style.display = "flex";
  inputText.value = "";
  highlightedText.innerHTML = "";
  citationList.innerHTML = "";
}

// Event listeners
xciteBtn.addEventListener("click", processCitations);
resetBtn.addEventListener("click", reset);
highlightedText.addEventListener("click", handleCitationClick);

// Enable button when text is entered
inputText.addEventListener("input", () => {
  xciteBtn.disabled = !inputText.value.trim();
});

// Handle keyboard shortcut (Ctrl/Cmd + Enter to submit)
inputText.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    if (inputText.value.trim()) {
      processCitations();
    }
  }
});
