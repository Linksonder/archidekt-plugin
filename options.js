document.addEventListener('DOMContentLoaded', function() {
  const collectionNameInput = document.getElementById('collectionName');
  const collectionIDInput = document.getElementById('collectionID');
  const addCollectionButton = document.getElementById('addCollection');
  const collectionList = document.getElementById('collectionList');

  // Load saved collections
  chrome.storage.sync.get(['collections'], function(data) {
    const collections = data.collections || [];
    collections.forEach(addCollectionToList);
  });

  // Add collection
  addCollectionButton.addEventListener('click', function() {
    const collectionName = collectionNameInput.value.trim();
    const collectionID = collectionIDInput.value.trim();
    if (collectionName && collectionID) {
      chrome.storage.sync.get(['collections'], function(data) {
        const collections = data.collections || [];
        const newCollection = { name: collectionName, id: collectionID };
        collections.push(newCollection);
        chrome.storage.sync.set({ collections: collections }, function() {
          addCollectionToList(newCollection);
          collectionNameInput.value = '';
          collectionIDInput.value = '';
        });
      });
    }
  });

  // Add collection to the list in the UI
  function addCollectionToList(collection) {
    const li = document.createElement('li');
    li.textContent = `${collection.name} (ID: ${collection.id})`;
    const removeButton = document.createElement('button');
    removeButton.textContent = 'Remove';
    removeButton.addEventListener('click', function() {
      removeCollection(collection, li);
    });
    li.appendChild(removeButton);
    collectionList.appendChild(li);
  }

  // Remove collection
  function removeCollection(collection, listItem) {
    chrome.storage.sync.get(['collections'], function(data) {
      const collections = data.collections || [];
      const index = collections.findIndex(c => c.name === collection.name && c.id === collection.id);
      if (index > -1) {
        collections.splice(index, 1);
        chrome.storage.sync.set({ collections: collections }, function() {
          collectionList.removeChild(listItem);
        });
      }
    });
  }
});
