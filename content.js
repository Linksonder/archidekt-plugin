console.log("EDHREC Archidekt Plugin is running");

let helloDiv;
const content = document.createElement('div');

async function createArchidektPlugin() {
  // Retrieve collections from storage
  const collections = await getCollections();

  // Add logo to title before text
//   const src = 'https://www.archidekt.com/images/logo.svg';
//   const logo = document.createElement('img');
//   logo.src = src;
//   logo.alt = 'Archidekt logo';
//   logo.classList.add('logo');

  const content = document.createElement('div');
//   content.append(logo);
  content.innerHTML += 'Look up card in Archidekt...';

  // Clear component and add content
  const component = document.createElement('div');
  component.appendChild(content);

  // Append to element with class that starts with 'Card_container' for EDHREC as first child
  const container = document.querySelector('[class^="Card_container"]');
  if (container) {
    container.insertBefore(component, container.firstChild);
  }

  // Find card name on page
  const cardName = retrieveCardNameFromUrl();

  // Find card in Archidekt in parallel
  const results = await Promise.all(collections.map(collection => findCardInArchidekt(collection, cardName)));

  // clear content
  content.innerHTML = '';

  // For each result render a link
  results.forEach(result => {
    content.innerHTML += `Found ${result.numberOfResults} <a href="${result.uri}" target="_blank">in ${result.collection.name}'s collection</a><br>`;
  });
}

let lastUrl = location.href;

function checkForUrlChanges() {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    console.log('URL changed:', url);
    createArchidektPlugin();
  }
}

createArchidektPlugin();

// Also check for URL changes periodically (as a fallback)
setInterval(checkForUrlChanges, 1000);

// Helper functions

function retrieveCardNameFromUrl() {
  // Last section of URL
  const url = window.location.href;
  const lastSection = url.split('/').pop();
  return lastSection;
}

async function findCardInArchidekt(collection, cardName) {
  const cardUri = `https://archidekt.com/collection/v2/${collection.id}?syntaxQuery=` + cardName;
  const uri = `https://api.allorigins.win/get?url=${encodeURIComponent(cardUri)}`;
  const data = await fetch(uri)
    .then(response => {
      if (response.ok) return response.json();
      throw new Error('Network response was not ok.');
    });

  const page_html = data.contents;

  // Use query selector to find number of results
  const parser = new DOMParser();
  const doc = parser.parseFromString(page_html, 'text/html');
  const numberOfResultsEl = doc.querySelector('.numberOfResults_resultQuantity__UuQWM');
  const numberOfResultsText = numberOfResultsEl ? numberOfResultsEl.textContent : '0';
  const numberOfResults = numberOfResultsText.match(/\d+/) ? numberOfResultsText.match(/\d+/)[0] : '0';

  return {
    numberOfResults: numberOfResults,
    uri: cardUri,
    collection: collection
  };
}

function getCollections() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(['collections'], function(data) {
      resolve(data.collections || []);
    });
  });
}
