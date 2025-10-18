document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    const submitButton = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const accessKey = contactForm.dataset.web3formsKey;

        if (!accessKey) {
            return;
        }

        // Get form data
        const formData = new FormData(contactForm);
        const name = formData.get('name').trim();
        const email = formData.get('email').trim();
        const message = formData.get('message').trim();

        // --- VALIDATION ---
        if (!name || !email || !message) {
            showStatus('Please fill out all fields.', 'error');
            return;
        }
        if (name.length < 2 || name.length > 20) {
            showStatus('Name must be between 2 and 20 characters.', 'error');
            return;
        }
        if (!validateEmail(email)) {
            showStatus('Please enter a valid email address.', 'error');
            return;
        }
        if (message.split(' ').length < 3) {
            showStatus('Message must contain at least 3 words.', 'error');
            return;
        }

        // --- SUBMISSION ---
        showStatus('Sending...', 'sending');
        submitButton.disabled = true;

        const data = {
            access_key: accessKey,
            name: name,
            email: email,
            message: message,
            from_name: "Portfolio Contact Form",
            subject: `[Portfolio-Contact] ${name} sent a message`
        };

        try {
            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (result.success) {
                showStatus('Message sent successfully!', 'success');
                contactForm.reset();
                setTimeout(() => {
                    showStatus('', '');
                    submitButton.disabled = false;
                }, 5000);
            } else {
                console.error("Submission Error:", result);
                showStatus(result.message || 'An error occurred. Please try again.', 'error');
                submitButton.disabled = false;
            }
        } catch (error) {
            console.error("Fetch Error:", error);
            showStatus('A network error occurred. Please check your connection.', 'error');
            submitButton.disabled = false;
        }
    });

    function showStatus(message, type) {
        formStatus.textContent = message;
        formStatus.className = `form-status ${type}`;
    }

    function validateEmail(email) {
        const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return re.test(String(email).toLowerCase());
    }
});