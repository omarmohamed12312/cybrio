// Only run the website when a local account is signed in.
let activeEmail = null;
let account = null;

try {
  activeEmail = localStorage.getItem('cybrio-active-account');
  account = JSON.parse(localStorage.getItem('cybrio-account:' + activeEmail) || 'null');
} catch {
  // A missing or unreadable account is treated as signed out.
}
if (!activeEmail || !account) { // Check whether a local account is signed in.
  location.replace('login.html'); // Redirect the signed-out visitor to Login.
} else { // Run the website for a signed-in student.
  const parameters = new URLSearchParams(location.search); // Read the query values in the page URL.
  // Keep profile and learning data separate for each account.
  function privateKey(key) { // Choose the browser storage key for a setting.
    if (['cybrio-profile', 'cybrio-company-project', 'cybrio-progress'].includes(key)) { // Check whether this setting holds student-specific data.
      return key + ':' + activeEmail; // Add the email to separate each student's data.
    }
    return key; // Use the original key for shared settings.
  }

  function readSetting(key) { // Read a saved preference from this browser.
    try { // Attempt browser storage access, which can be blocked.
      return localStorage.getItem(privateKey(key)); // Return the saved value for this key.
    } catch { // Handle unavailable browser storage.
      return null; // Use the caller’s fallback when storage cannot be read.
    }
  }
  function writeSetting(key, value) { // Save a preference in this browser.
    try { // Attempt browser storage access, which can be blocked.
      localStorage.setItem(privateKey(key), value); // Store the key and value for later visits.
      return true; // Report that the preference was saved.
    } catch { // Handle unavailable browser storage.
      return false; // Report that the preference could not be saved.
    }
  }
  // Navigation icons shared by all pages.
  const icons = { // List the SVG shapes used by the sidebar.
    shield: '<path d="m12 2 9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6zM12 8v8m-4-4h8"/>', // Define the SVG paths for this sidebar icon.
    split: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 4v16"/>', // Define the SVG paths for this sidebar icon.
    home: '<path d="m3 11 9-8 9 8v9H3zM9 20v-6h6v6"/>', // Define the SVG paths for this sidebar icon.
    code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-12-4 14"/>', // Define the SVG paths for this sidebar icon.
    book: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h5"/>' // Define the SVG paths for this sidebar icon.
  };

  function icon(name) { // Build an SVG icon from its saved paths.
    return `<svg class="icon" viewBox="0 0 24 24">${icons[name]}</svg>`; // Return a complete SVG with those paths.
  }

  const main = document.querySelector('main'); // Find the page’s main content container.
  const view = main.dataset.view; // Read which page is open from its HTML.

  // Shared sidebar and theme switch.
  const navigation = [ // List the label, page, URL, and icon for each navigation link.
    { page: 'home', file: 'home.html', icon: 'home', label: 'Home' }, // Describe this destination in the sidebar.
    { page: 'courses', file: 'courses.html', icon: 'code', label: 'Courses' }, // Describe this destination in the sidebar.
    { page: 'learning', file: 'learning-center.html', icon: 'book', label: 'Learning Center' } // Describe this destination in the sidebar.
  ];

  let links = ''; // Start with an empty string for the navigation links.
  for (const item of navigation) { // Build one navigation link for each destination.
    // Append the next link to the shared navigation.
    links += `
      <a data-page="${item.page}" href="${item.file}">
        <span>${icon(item.icon)}</span><span>${item.label}</span> <!-- Show the icon and text for the navigation item. -->
      </a>`;
  }

  // Insert the shared sidebar before the page content.
  main.insertAdjacentHTML('beforebegin', `
    <aside>
      <div class="brand"> <!-- Group the logo and sidebar toggle. -->
        <span>${icon('shield')}</span><strong>CYBRIO</strong> <!-- Show the shield icon and brand name. -->
        <button id="sidebar-toggle" type="button">${icon('split')}</button> <!-- Create the sidebar toggle and show its icon. -->
      </div>
      <nav>${links}</nav> <!-- Place the generated navigation links together. -->
      <a class="profile" data-page="settings" href="settings.html">
        <span class="avatar">O</span> <!-- Show the default avatar initial. -->
        <span><strong>Settings</strong><small class="profile-name">Omar</small></span> <!-- Show Settings and the default profile name. -->
      </a>
    </aside>`);
  document.querySelector(`[data-page="${view}"]`).setAttribute('data-current', ''); // Mark the matching sidebar link as selected.

  // Insert the shared theme toolbar at the top of the page.
  main.insertAdjacentHTML('afterbegin', `
    <div class="theme-toolbar"> <!-- Place the theme switch in the shared toolbar. -->
      <button id="theme-toggle" type="button"> <!-- Create the button that changes themes. -->
        <span class="theme-track"> <!-- Wrap the visual parts of the switch. -->
          <span class="theme-cloud"></span> <!-- Draw the cloud for the light theme. -->
          <span class="theme-stars">✦ · ✧</span> <!-- Show the stars for the dark theme. -->
          <span class="theme-thumb"></span> <!-- Draw the sliding sun or moon. -->
        </span>
      </button>
    </div>`);

  const themeButton = document.querySelector('#theme-toggle'); // Find the shared theme switch.
  let theme = parameters.get('theme') || readSetting('cybrio-theme'); // Read the theme from the URL or saved preference.
  // Carry the theme between local HTML pages, even if browser storage is unavailable.
  function applyTheme(next) { // Apply the selected theme and update navigation links.
    theme = next === 'light' ? 'light' : 'dark'; // Normalize the choice to light or dark.
    document.documentElement.dataset.theme = theme; // Set the HTML attribute used by the theme’s CSS.
    themeButton.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'; // Describe the next theme switch in the button tooltip.
    writeSetting('cybrio-theme', theme); // Remember the selected theme.
    document.querySelectorAll('a[href]').forEach(link=>{ // Update each link so the next page receives the same theme.
      const url = new URL(link.href); // Read a link’s URL without losing its existing parameters.
      if (url.origin !== location.origin) return; // Leave external links such as WhatsApp unchanged.
      url.searchParams.set('theme',theme); // Add the active theme to this URL.
      link.href = url.href; // Replace the link with its updated URL.
    });
  }
  applyTheme(theme); // Apply the initial theme as the page loads.
  themeButton.addEventListener('click',()=>{ // Handle a click on the theme switch.
    applyTheme(theme === 'light' ? 'dark' : 'light'); // Switch to the opposite theme.
    const url = new URL(location.href); // Read the current URL before updating the theme parameter.
    url.searchParams.set('theme',theme); // Add the active theme to this URL.
    history.replaceState(null,'',url); // Update the address without reloading the page.
  });
  // Filter the cards already on the Courses page.
  const search = document.querySelector('#search'); // Find the course search field when present.
  if (search) { // Run search setup only on the Courses page.
    const cards = document.querySelectorAll('#courses article'); // Find the course cards already defined in HTML.
    const empty = document.querySelector('#no-courses'); // Find the no-results message.

    function filterCourses() { // Show cards whose titles match the current search.
      const keyword = search.value.trim().toLowerCase(); // Ignore surrounding spaces and capitalization.
      let found = false; // Track whether any card matches the query.

      for (const card of cards) { // Check each course card against the search.
        const name = card.querySelector('h2').textContent.toLowerCase(); // Read and lowercase this card’s title.
        card.hidden = !name.includes(keyword); // Use the HTML hidden state for a card that does not match.
        if (!card.hidden) found = true; // Record that at least one matching card is visible.
      }
      empty.hidden = found; // Show the no-results message only when no cards match.
    }

    search.addEventListener('input', filterCourses); // Filter the cards whenever the search changes.
    filterCourses(); // Apply the filter when the page loads.
  }
  const sidebarToggle = document.querySelector('#sidebar-toggle'); // Find the sidebar size toggle.
  const shell = document.querySelector('.shell'); // Find the wrapper whose CSS controls sidebar width.
  function setSidebar(collapsed){ // Apply the chosen sidebar size.
    shell.classList.toggle('compact', collapsed); // Toggle the CSS class for the compact sidebar.
    sidebarToggle.title = collapsed ? 'Expand sidebar' : 'Collapse sidebar'; // Describe the next sidebar action in the tooltip.
  }
  setSidebar(readSetting('cybrio-sidebar')==='compact'); // Restore the saved sidebar width.
  sidebarToggle.addEventListener('click',()=>{ // Handle a click on the sidebar toggle.
    const collapsed = !shell.classList.contains('compact'); // Choose the opposite sidebar size.
    setSidebar(collapsed); // Apply the new sidebar size.
    writeSetting('cybrio-sidebar',collapsed?'compact':'expanded'); // Remember the sidebar size for later visits.
  });
  // Save profile information locally and reuse it on every page.
  const profile = JSON.parse(readSetting('cybrio-profile') || 'null') || { // Load the current student's saved profile or a default profile.
    firstName: account.firstName, lastName: account.lastName, email: activeEmail, phone: '', photo: '' // Use the account's registered name and email as defaults.
  };

  function showPhoto(avatar, photo) { // Show the selected picture in an avatar.
    avatar.textContent = ''; // Remove the previous picture or initial.
    avatar.classList.toggle('has-photo', Boolean(photo)); // Toggle the photo style when a picture exists.
    if (photo) { // Check whether a custom photo exists.
      const image = document.createElement('img'); // Create an image element for the uploaded photo.
      image.src = photo; // Set its source to the saved photo.
      image.alt = 'Profile picture'; // Describe the profile image.
      avatar.appendChild(image); // Insert the image inside the avatar.
    }
  }

  function showProfile() { // Update the profile name and picture across the current page.
    const name = (profile.firstName + ' ' + profile.lastName).trim(); // Combine the first and last names.
    for (const label of document.querySelectorAll('.profile-name')) { // Find every spot displaying the profile name.
      label.textContent = name; // Replace the displayed name.
    }
    document.querySelector('.profile .avatar').classList.add('profile-avatar'); // Apply the shared profile avatar style.
    showPhoto(document.querySelector('.profile .avatar'), profile.photo); // Display the profile picture in the sidebar.
  }

  showProfile(); // Show the saved profile when the page loads.
  const settings = document.querySelector('.settings'); // Find the Settings form.
  if (settings) { // Run the Settings logic only on its page.
    const firstName = document.querySelector('#first-name'); // Find the first name field.
    const lastName = document.querySelector('#last-name'); // Find the last name field.
    const email = document.querySelector('#email'); // Find the email field.
    const phone = document.querySelector('#phone'); // Find the phone number field.
    const photoInput = document.querySelector('#profile-picture'); // Find the image upload input.
    const removePicture = document.querySelector('#remove-picture'); // Find the photo removal button.
    const preview = document.querySelector('.profile-preview'); // Find the profile picture preview.
    const status = document.querySelector('#status'); // Find the feedback message.
    let photo = profile.photo; // Keep the current picture until a new one is chosen.

    firstName.value = profile.firstName; // Load the saved first name into the form.
    lastName.value = profile.lastName; // Load the saved last name into the form.
    email.value = profile.email; // Load the saved email into the form.
    phone.value = profile.phone; // Load the saved phone number into the form.
    showPhoto(preview, photo); // Display the saved image in the preview.
    removePicture.hidden = !photo; // Show the removal button only when there is a picture.

    removePicture.addEventListener('click', function () { // Handle the request to remove the photo.
      photo = ''; // Clear the picture from the form's unsaved values.
      photoInput.value = ''; // Clear the current file selection.
      showPhoto(preview, photo); // Show the default profile picture again.
      removePicture.hidden = true; // Hide the removal button when there is no photo.
      status.textContent = 'Picture removed. Save changes to apply it.'; // Ask the user to save the new setting.
    });

    photoInput.addEventListener('change', async function () { // Handle the user choosing a picture.
      const file = photoInput.files[0]; // Read the selected file.
      if (!file) return; // Stop if the user cancels the file selection.
      const saveButton = settings.querySelector('button[type="submit"]'); // Find the button used to save changes.
      saveButton.disabled = true; // Prevent saving while the image is processed.
      photoInput.disabled = true; // Prevent another file selection while processing the image.
      removePicture.disabled = true; // Prevent photo removal while an image is being processed.
      try { // Try to decode and resize the chosen image.
        const bitmap = await createImageBitmap(file); // Decode the file as a bitmap.
        const canvas = document.createElement('canvas'); // Create a temporary canvas for resizing.
        canvas.width = canvas.height = 320; // Set the picture size to 320 by 320 pixels.
        const size = Math.min(bitmap.width, bitmap.height); // Find the shorter side of the original image.
        canvas.getContext('2d').drawImage(bitmap, (bitmap.width - size) / 2, (bitmap.height - size) / 2, size, size, 0, 0, 320, 320); // Crop the center and resize it to the square canvas.
        photo = canvas.toDataURL('image/jpeg', 0.85); // Convert the resized image into a compressed JPEG.
        bitmap.close(); // Release the decoded bitmap.
        showPhoto(preview, photo); // Show the new picture in the preview.
        removePicture.hidden = false; // Let the user remove the selected picture.
        status.textContent = 'Picture ready. Save changes to apply it.'; // Tell the user the image is ready to save.
      } catch { // Handle invalid or unreadable images.
        status.textContent = 'Please choose a valid image.'; // Display an error message for the invalid image.
      }
      photoInput.disabled = false; // Enable the file input again.
      removePicture.disabled = false; // Enable photo removal again.
      saveButton.disabled = false; // Enable the Save changes button again.
    });

    settings.addEventListener('submit', function (event) { // Handle submission of the profile form.
      event.preventDefault(); // Keep the page from refreshing.
      const updated = { // Build the updated profile from the form values.
        firstName: firstName.value.trim(), lastName: lastName.value.trim(), // Read and trim the first and last names.
        email: email.value.trim(), phone: phone.value.trim(), photo: photo // Read the contact fields and chosen picture.
      };
      if (!updated.firstName) { // Check that the first name is not blank.
        status.textContent = 'Enter your first name.'; // Display a message if the name is missing.
        return; // Stop the save when the first name is missing.
      }
      if (writeSetting('cybrio-profile', JSON.stringify(updated))) { // Try to save the updated profile in browser storage.
        Object.assign(profile, updated); // Copy the saved values into the current profile.
        showProfile(); // Refresh the name and sidebar image.
        status.textContent = 'Changes saved.'; // Confirm that the profile was saved.
      } else { // Handle storage failure.
        status.textContent = 'Could not save changes. Browser storage is unavailable or full.'; // Tell the user that the save failed.
      }
    });
  }

  // Save real progress for each signed-in student's four courses.
  const progress = JSON.parse(readSetting('cybrio-progress') || '{"videos":[],"activity":[]}'); // Load the current student's introduction and activity history.
  function recordActivity() { // Record a completed learning activity.
    progress.activity.push(new Date().toDateString()); // Add today's date to the activity history.
    return writeSetting('cybrio-progress', JSON.stringify(progress)); // Save the updated progress in this student's storage.
  }

  const logout = document.querySelector('#logout'); // Find the Log out button.
  if (logout) { // Set up logout only if the button exists.
    logout.addEventListener('click', function () { // Handle a click on Log out.
      localStorage.removeItem('cybrio-active-account'); // Remove the active account from local storage.
      location.replace('login.html'); // Redirect the signed-out visitor to Login.
    });
  }

  // Check account changes, including browser Back and other open tabs.
  function checkAccount() { // Check whether the active account changed.
    if (localStorage.getItem('cybrio-active-account') !== activeEmail) location.reload(); // Reload when the student signs out or switches accounts.
  }
  window.addEventListener('pageshow', checkAccount); // Check the account when a page returns from browser history.
  window.addEventListener('storage', checkAccount); // Check the account whenever another tab changes storage.

  // Each course reads the work saved by the previous course.
  const projectForm = document.querySelector('.project-form'); // Find the company project form.
  if (projectForm) { // Run this code only on a course project page.
    const courseFiles = ['course-network-basics.html', 'course-ccna.html', 'course-ejpt.html', 'course-purple-team.html']; // List the four course pages in project order.
    const taskNames = ['Device inventory', 'Network plan', 'Assessment report', 'Improvement plan']; // List the name of each project deliverable.
    const step = Number(projectForm.dataset.step); // Read the current project step from the form.
    const video = document.querySelector('video'); // Find the course introduction video.
    video.addEventListener('ended', function () { // Listen for the end of the introduction.
      if (progress.videos.includes(step)) return; // Skip introductions that have already been counted.
      progress.videos.push(step); // Mark this course introduction as watched.
      recordActivity(); // Save the updated progress and record today's activity.
    });
    const work = JSON.parse(readSetting('cybrio-company-project') || '[]'); // Load previously saved project work.
    const answer = document.querySelector('#project-answer'); // Find the current answer field.
    const historyBox = document.querySelector('#project-history'); // Find the box for previous course results.
    const status = document.querySelector('#project-status'); // Find the project feedback message.
    const lock = document.querySelector('#project-lock'); // Find the message shown when a prerequisite is missing.
    const next = document.querySelector('#next-course'); // Find the link to continue to the next course.
    const download = document.querySelector('#download-project'); // Find the final report download button.

    // Show every previous result as plain text.
    for (let i = 0; i < step; i++) { // Loop through the course steps that come before the current one.
      if (work[i]) { // Check whether a previous answer exists.
        const heading = document.createElement('h3'); // Create a heading for the previous deliverable.
        const text = document.createElement('p'); // Create a paragraph for the previous answer.
        heading.textContent = taskNames[i]; // Set the heading to the deliverable name.
        text.textContent = work[i]; // Insert the saved answer as plain text.
        historyBox.append(heading, text); // Add the heading and answer to the history box.
        historyBox.hidden = false; // Show the history box when there is saved work.
      }
    }

    // Unlock the activity after all previous work has been saved.
    const missing = courseFiles.findIndex((file, index) => index < step && !work[index]); // Find the earliest incomplete prerequisite.
    if (missing !== -1) { // Check whether an earlier course is incomplete.
      projectForm.hidden = true; // Hide the current project form until the missing step is complete.
      lock.hidden = false; // Show the prerequisite message.
      document.querySelector('#previous-course').href = courseFiles[missing] + '?theme=' + theme; // Link to the missing course using the current theme.
    } else { // Continue when all prerequisites are complete.
      answer.value = work[step] || ''; // Restore the previously saved answer for this step.
      if (next) { // Check whether a next-course link exists.
        next.href = courseFiles[step + 1] + '?theme=' + theme; // Set the next-course link and pass the theme.
        next.hidden = !work[step]; // Hide the next-course link until work is saved.
      }
      if (download) download.hidden = !work[step]; // Show the report button only if the final task is saved.

      // The alert changes depending on the inventory submitted in the first course.
      if (step === 3) { // Run the simulated alert only in the final course.
        const alert = document.querySelector('#project-alert'); // Find the alert message element.
        alert.hidden = false; // Display the simulated alert.
        const hasReception = work[0].toLowerCase().includes('reception-01'); // Check whether the saved inventory includes Reception-01.
        alert.textContent = hasReception // Choose an alert message based on the saved inventory.
          ? 'Alert: Reception-01 is listed in your inventory. Check its assigned network and the access risk in your earlier report.' // Explain the next action when the reception device is listed.
          : 'Alert: Reception-01 is missing from your inventory. Return to Network Basics and update the inventory before completing the improvement plan.'; // Explain the missing device when it is not listed.
        if (!hasReception) { // Require the student to go back if the device is missing.
          projectForm.hidden = true; // Hide the final project form until the inventory is corrected.
          lock.hidden = false; // Show the prerequisite message.
          document.querySelector('#previous-course').href = courseFiles[0] + '?theme=' + theme; // Link back to Network Basics with the selected theme.
          document.querySelector('#previous-course').textContent = 'Return to Network Basics'; // Label the correction link clearly.
        }
      }

      projectForm.addEventListener('submit', function (event) { // Handle submission of the current project answer.
        event.preventDefault(); // Keep submission from refreshing the course page.
        const text = answer.value.trim(); // Read the answer and trim surrounding spaces.
        if (!text) { // Check that the answer is not empty.
          status.textContent = 'Write your project work first.'; // Ask the student to write an answer.
          return; // Stop the save for an empty answer.
        }
        const firstSave = !work[step]; // Count only the first completed project task.
        const updated = work.slice(); // Copy the saved work so existing answers are preserved.
        updated[step] = text; // Put the current answer in its numbered step.
        if (!writeSetting('cybrio-company-project', JSON.stringify(updated))) { // Try to save all project answers in browser storage.
          status.textContent = 'Could not save your work. Check browser storage.'; // Display a message if the project could not be saved.
          return; // Stop when storage fails.
        }
        work[step] = text; // Update the saved answer in memory.
        if (firstSave) recordActivity(); // Count the project task only on its first successful save.
        status.textContent = next ? 'Saved. Your project work carries over to the next course.' : 'Project completed. You can download your report.'; // Show a completion message appropriate for the course.
        if (next) next.hidden = false; // Show the next-course link after saving.
        if (download) download.hidden = false; // Show the report download button after saving.
      });

      if (download) { // Set up report downloading on the final course only.
        download.addEventListener('click', function () { // Handle a click on the report download button.
          let report = 'Nile Office - Cybersecurity Project\n\n'; // Start the report with the company project title.
          for (let i = 0; i < taskNames.length; i++) { // Loop over the four project deliverables.
            report += taskNames[i] + '\n' + work[i] + '\n\n'; // Add each deliverable name and saved answer to the report.
          }
          const url = URL.createObjectURL(new Blob([report], { type: 'text/plain' })); // Create a local downloadable text file.
          const link = document.createElement('a'); // Create a temporary download link.
          link.href = url; // Set the link to the report file.
          link.download = 'Cybrio-Nile-Office-Project.txt'; // Choose the name of the report file.
          link.click(); // Start the browser download.
          setTimeout(() => URL.revokeObjectURL(url), 1000); // Release the temporary file URL after the download starts.
        });
      }
    }
  }

  // A staggered field of small diamonds bends away from the pointer.
  function addInteractiveBackground() { // Set up the Home page’s pointer-reactive diamonds.
    const canvas = document.createElement('canvas'); // Create the drawing surface.
    const context = canvas.getContext('2d'); // Get the canvas’s 2D drawing tools.
    if (!context) return; // Skip the effect when the browser cannot draw it.

    canvas.className = 'pointer-background'; // Apply the positioning rules from the shared stylesheet.
    document.body.prepend(canvas); // Insert the canvas behind the page layout.

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)'); // Read the user’s reduced-motion preference.
    const points = []; // Keep the position and movement of each diamond.
    const pointer = { x: Infinity, y: Infinity }; // Start with the pointer outside the visible field.
    let frame = 0; // Track whether a redraw is already scheduled.
    let color; // Hold the active theme’s diamond color.

    function draw() { // Redraw the entire field for one animation frame.
      frame = 0; // Clear the pending-frame flag now that drawing has started.
      context.clearRect(0, 0, innerWidth, innerHeight); // Clear the previous frame before redrawing.
      context.fillStyle = color; // Use the active diamond color for the next shapes.
      let moving = false; // Track whether any diamond still needs to move.

      for (const point of points) { // Update and draw every diamond.
        const dx = point.x - pointer.x; // Measure horizontal distance from the pointer.
        const dy = point.y - pointer.y; // Measure vertical distance from the pointer.
        const distance = Math.hypot(dx, dy); // Calculate the straight-line distance to the pointer.
        const strength = distance < 145 ? (1 - distance / 145) ** 2 : 0; // Fade the pointer’s influence to zero at 145 pixels.
        const shift = strength ? 36 * strength / Math.max(distance, 1) : 0; // Scale the outward displacement and avoid dividing by zero.
        const targetX = dx * shift || 0; // Calculate the target horizontal displacement.
        const targetY = dy * shift || 0; // Calculate the target vertical displacement.
        point.offsetX += (targetX - point.offsetX) * 0.19; // Ease the current horizontal offset toward its target.
        point.offsetY += (targetY - point.offsetY) * 0.19; // Ease the current vertical offset toward its target.
        if (Math.abs(targetX - point.offsetX) + Math.abs(targetY - point.offsetY) > 0.08) { // Check whether the remaining movement is still visible.
          moving = true; // Schedule another frame because a diamond has not settled.
        } else { // Snap to the target when the remaining distance is negligible.
          point.offsetX = targetX;
          point.offsetY = targetY;
        }

        const x = point.x + point.offsetX; // Find the diamond’s current horizontal drawing position.
        const y = point.y + point.offsetY; // Find the diamond’s current vertical drawing position.
        const size = 1.4 + strength * 1.8; // Increase the diamond’s size near the pointer.
        context.globalAlpha = 0.26 + strength * 0.55; // Make the diamond more visible near the pointer.
        context.beginPath(); // Start a new diamond outline.
        context.moveTo(x, y - size); // Start the outline at the top corner.
        context.lineTo(x + size, y); // Draw the right corner.
        context.lineTo(x, y + size); // Draw the bottom corner.
        context.lineTo(x - size, y); // Draw the left corner.
        context.fill(); // Close and fill the diamond.
      }
      if (moving) requestDraw(); // Keep animating until all diamonds settle.
    }

    function requestDraw() { // Schedule a draw only when needed.
      if (!frame && !reducedMotion.matches) frame = requestAnimationFrame(draw); // Request one frame if motion is allowed and none is queued.
    }

    function resize() { // Rebuild the diamond field for the current viewport size.
      const scale = Math.min(devicePixelRatio || 1, 2); // Use the device’s pixel ratio up to a maximum of two.
      canvas.width = Math.round(innerWidth * scale); // Set the canvas’s drawing width in device pixels.
      canvas.height = Math.round(innerHeight * scale); // Set the canvas’s drawing height in device pixels.
      context.setTransform(scale, 0, 0, scale, 0, 0); // Keep drawing coordinates in CSS pixels.
      points.length = 0; // Clear the old diamond positions.
      for (let y = 17, row = 0; y < innerHeight; y += 31, row += 1) { // Create evenly spaced rows down the screen.
        for (let x = 17 + (row % 2) * 16; x < innerWidth; x += 32) { // Offset alternate rows and space the diamonds evenly.
          points.push({ x, y, offsetX: 0, offsetY: 0 }); // Add a diamond with no starting displacement.
        }
      }
      requestDraw(); // Queue a redraw so the latest changes are visible.
    }

    function updateColor() { // Update the diamond color when the theme changes.
      color = getComputedStyle(document.documentElement).getPropertyValue('--pointer-point').trim(); // Read the current diamond color from the CSS variable.
      requestDraw(); // Queue a redraw so the latest changes are visible.
    }

    function resetPointer() { // Move the pointer out of range so the field settles.
      pointer.x = Infinity; // Clear the last horizontal pointer position.
      pointer.y = Infinity; // Clear the last vertical pointer position.
      requestDraw(); // Queue a redraw so the latest changes are visible.
    }

    window.addEventListener('pointermove', event => { // Listen for pointer movement anywhere on Home.
      if (event.pointerType === 'touch' || reducedMotion.matches) return; // Ignore touch input and respect reduced motion.
      pointer.x = event.clientX; // Record the pointer’s horizontal position in the viewport.
      pointer.y = event.clientY; // Record the pointer’s vertical position in the viewport.
      requestDraw(); // Queue a redraw so the latest changes are visible.
    }, { passive: true }); // Allow normal browser input without blocking it.
    document.documentElement.addEventListener('pointerleave', resetPointer); // Reset the field when the pointer leaves the page.
    window.addEventListener('blur', resetPointer); // Reset the field when the browser loses focus.
    window.addEventListener('resize', resize); // Rebuild the field when the viewport changes.
    reducedMotion.addEventListener('change', resetPointer); // Reset the field when the motion preference changes.
    new MutationObserver(updateColor).observe(document.documentElement, { // Watch the HTML element for theme changes.
      attributes: true, // Observe changes to element attributes.
      attributeFilter: ['data-theme'] // React only when the theme attribute changes.
    });
    updateColor(); // Load the initial diamond color.
    resize(); // Set the initial canvas size and diamond positions.
  }

  if (view === 'home') { // Keep the moving background exclusive to Home.
    // Calculate progress from watched introductions and saved project tasks.
    const savedWork = JSON.parse(readSetting('cybrio-company-project') || '[]'); // Read this student's saved company project tasks.
    const rows = document.querySelectorAll('.progress-row'); // Find the four progress rows on the Dashboard.
    let completed = 0; // Start the completed-course counter at zero.
    let total = 0; // Start the total progress at zero.
    for (let i = 0; i < rows.length; i++) { // Calculate progress for each course.
      let percent = 0; // Start this course's progress at zero.
      if (progress.videos.includes(i)) percent += 50; // Award 50 percent for watching the introduction.
      if (savedWork[i]) percent += 50; // Award 50 percent for saving the project task.
      rows[i].querySelector('progress').value = percent; // Update the course progress bar.
      rows[i].querySelector('small').textContent = percent + '%'; // Display the course percentage beside the bar.
      total += percent; // Add the current course progress to the total.
      if (percent === 100) completed++; // Count the course as complete if progress reaches 100 percent.
    }
    const average = Math.round(total / rows.length); // Calculate the average progress across the four courses.
    document.querySelector('#completed-courses').textContent = completed; // Display the number of completed courses.
    document.querySelector('#watched-videos').textContent = progress.videos.length; // Display how many introductions the student watched.
    document.querySelector('#saved-tasks').textContent = savedWork.filter(Boolean).length; // Display the number of saved project tasks.
    document.querySelector('.ring strong').textContent = average + '%'; // Show the overall progress percentage inside the ring.
    document.querySelector('.ring-value').setAttribute('stroke-dasharray', average + ' 100'); // Set the visible length of the progress ring.

    // Draw the last seven days of saved tasks and watched videos.
    const points = []; // Prepare a list of chart coordinates.
    const dots = document.querySelectorAll('#chart .chart-dot'); // Find the seven data points on the chart.
    const labels = document.querySelectorAll('#chart .chart-label'); // Find the seven weekday labels.
    const counts = []; // Prepare a list of activity counts.
    for (let i = 0; i < 7; i++) { // Loop through the seven days or chart points.
      const day = new Date(); // Create today's date.
      day.setDate(day.getDate() - 6 + i); // Move the date back to the corresponding day.
      counts.push(progress.activity.filter(date => date === day.toDateString()).length); // Count learning activities saved on the current date.
      labels[i].textContent = day.toLocaleDateString('en', { weekday: 'short' }); // Set the weekday label in English.
    }
    const maximum = Math.max(1, ...counts); // Choose a scale of at least one to avoid division by zero.
    for (let i = 0; i < 7; i++) { // Loop through the seven days or chart points.
      const x = Number(dots[i].getAttribute('cx')); // Read the chart point's horizontal coordinate.
      const y = 169 - counts[i] * 150 / maximum; // Calculate the vertical coordinate using the activity count.
      dots[i].setAttribute('cy', y); // Move the point to its calculated height.
      dots[i].querySelector('title').textContent = labels[i].textContent + ': ' + counts[i] + ' activities'; // Show the day and activity count in the point's tooltip.
      points.push(x + ',' + y); // Add this coordinate pair to the chart.
    }
    document.querySelector('#chart polyline').setAttribute('points', points.join(' ')); // Connect the chart points with the line.
    document.querySelector('#chart polygon').setAttribute('points', '32,169 ' + points.join(' ') + ' 596,169'); // Fill the area below the activity line.
    document.querySelector('.change').textContent = counts.reduce((sum, count) => sum + count, 0) + ' activities'; // Display the total activity count over the last seven days.
    addInteractiveBackground(); // Start the Home background effect.
  }
}
