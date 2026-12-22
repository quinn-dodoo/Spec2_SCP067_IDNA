// Build one shared About/how-to-play dialog for whichever page loaded this script.
const infoDialog = document.createElement('dialog');
infoDialog.className = 'site-info-dialog';
infoDialog.id = 'site-info-dialog';
infoDialog.setAttribute('aria-labelledby', 'site-info-title');
infoDialog.innerHTML = `
  <header class="info-canopy">
    <h2 id="site-info-title">RESELF</h2>
    <button type="button" class="info-close idna-close" aria-label="Close experience information" autofocus>x</button>
  </header>
  <div class="info-scroll" tabindex="0" role="region" aria-label="About Reself and how to play">
    <div class="info-columns">
      <section class="info-concept">
        <h3>THE CONCEPT</h3>
        <p class="info-question">What can your choices <em>grow</em>?</p>
        <p><strong>RESELF</strong> turns the things you choose into a one-of-a-kind identity. Pick five pieces that feel like you and drop them into the purse.</p>
        <p>Your choices grow into a living network of circles and coloured veins. Explore it, change it, and make the final identity feel like your own.</p>
      </section>
      <section class="info-play">
        <h3>HOW TO PLAY</h3>
        <ol>
          <li><strong>Click and drag five items</strong> from the shelves into the purse. After the fifth item, choose <strong>Yes</strong> to create your identity vein.</li>
          <li>On the vein page, <strong>move your pointer around the network</strong>: the veins flow away and new circles appear along its path. You can press <strong>G</strong> to generate a fresh arrangement and explore the options we have given to you!.</li>
          <li>To put yourself in the network, choose <strong>Add your face</strong>, start the camera, and capture your face. Then select <strong>Replace all circles</strong> to use it for every node.</li>
          <li>In the Identity Gallery, <strong>drag empty space</strong> to pan and scroll to zoom. Single-click an identity to preview it; double-click to add ten connected copies at random positions and sizes. Copies stay in this browser.</li>
        </ol>
        <p class="info-nav">Select the <strong>IDNA logo</strong> to go back to the street or choose <strong>Reception</strong> from the menu to return to the reception.</p>
      </section>
    </div>
    <footer class="info-footer">
      <span>RESELF · IDENTITY REINVENT</span>
      <span></span>
    </footer>
  </div>`;
document.body.append(infoDialog);

const closeInfoButton = infoDialog.querySelector('.info-close');
// Every page's About button opens the same dialog instance.
document.querySelectorAll('.site-info-trigger').forEach((button) => {
  button.addEventListener('click', () => infoDialog.showModal());
});
closeInfoButton.addEventListener('click', () => infoDialog.close());
// Clicking the dimmed area outside the panel closes the dialog too.
infoDialog.addEventListener('click', (event) => {
  if (event.target === infoDialog) infoDialog.close();
});
