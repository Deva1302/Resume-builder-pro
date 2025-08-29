// Global variables
let resumeData = {
    personal: {},
    education: [],
    experience: [],
    projects: [],
    skills: {}
};

const API_BASE = 'http://localhost:3000/api';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    loadResumeFromStorage();
    bindFormEvents();
});

// Tab functionality
function initializeTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            btn.classList.add('active');
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
}

// Bind form events for auto-saving
function bindFormEvents() {
    // Personal info form
    const personalForm = document.getElementById('personal-form');
    if (personalForm) {
        personalForm.addEventListener('input', debounce(savePersonalInfo, 500));
    }

    // Skills form
    const skillsForm = document.getElementById('skills-form');
    if (skillsForm) {
        skillsForm.addEventListener('input', debounce(saveSkillsInfo, 500));
    }

    // Enhance buttons
    document.querySelectorAll('.enhance-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const field = this.getAttribute('data-field');
            enhanceField(field);
        });
    });
}

// Debounce function to prevent excessive API calls
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Save personal information
function savePersonalInfo() {
    const form = document.getElementById('personal-form');
    const formData = new FormData(form);
    
    resumeData.personal = {};
    for (let [key, value] of formData.entries()) {
        resumeData.personal[key] = value;
    }
    
    saveToLocalStorage();
}

// Save skills information
function saveSkillsInfo() {
    const form = document.getElementById('skills-form');
    const formData = new FormData(form);
    
    resumeData.skills = {};
    for (let [key, value] of formData.entries()) {
        resumeData.skills[key] = value;
    }
    
    saveToLocalStorage();
}

// Add education entry
function addEducation() {
    const educationList = document.getElementById('education-list');
    const id = Date.now();
    
    const educationHTML = `
        <div class="item-card" data-id="${id}">
            <button type="button" class="remove-btn" onclick="removeItem(this, 'education', ${id})">×</button>
            <div class="form-row">
                <div class="form-group">
                    <label>Institution Name *</label>
                    <input type="text" name="institution" required onchange="updateEducation(${id})">
                </div>
                <div class="form-group">
                    <label>Degree *</label>
                    <input type="text" name="degree" required onchange="updateEducation(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Field of Study</label>
                    <input type="text" name="field" onchange="updateEducation(${id})">
                </div>
                <div class="form-group">
                    <label>Grade/GPA</label>
                    <input type="text" name="grade" onchange="updateEducation(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="date" name="startDate" onchange="updateEducation(${id})">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate" onchange="updateEducation(${id})">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3" placeholder="Achievements, relevant coursework, etc." onchange="updateEducation(${id})"></textarea>
            </div>
        </div>
    `;
    
    educationList.insertAdjacentHTML('beforeend', educationHTML);
    
    // Add to resumeData
    resumeData.education.push({
        id: id,
        institution: '',
        degree: '',
        field: '',
        grade: '',
        startDate: '',
        endDate: '',
        description: ''
    });
    
    saveToLocalStorage();
}

// Update education entry
function updateEducation(id) {
    const card = document.querySelector(`[data-id="${id}"]`);
    const inputs = card.querySelectorAll('input, textarea');
    
    const educationIndex = resumeData.education.findIndex(edu => edu.id === id);
    if (educationIndex > -1) {
        inputs.forEach(input => {
            resumeData.education[educationIndex][input.name] = input.value;
        });
        saveToLocalStorage();
    }
}

// Add work experience entry
function addExperience() {
    const experienceList = document.getElementById('experience-list');
    const id = Date.now();
    
    const experienceHTML = `
        <div class="item-card" data-id="${id}">
            <button type="button" class="remove-btn" onclick="removeItem(this, 'experience', ${id})">×</button>
            <div class="form-row">
                <div class="form-group">
                    <label>Job Title *</label>
                    <input type="text" name="title" required onchange="updateExperience(${id})">
                </div>
                <div class="form-group">
                    <label>Company *</label>
                    <input type="text" name="company" required onchange="updateExperience(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Location</label>
                    <input type="text" name="location" onchange="updateExperience(${id})">
                </div>
                <div class="form-group">
                    <label>Employment Type</label>
                    <select name="type" onchange="updateExperience(${id})">
                        <option value="">Select type</option>
                        <option value="Full-time">Full-time</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Internship">Internship</option>
                        <option value="Freelance">Freelance</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="date" name="startDate" onchange="updateExperience(${id})">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate" onchange="updateExperience(${id})">
                    <label style="margin-top: 5px;">
                        <input type="checkbox" name="current" onchange="updateExperience(${id})"> Currently working here
                    </label>
                </div>
            </div>
            <div class="form-group">
                <label>Job Description *</label>
                <textarea name="description" rows="4" placeholder="Describe your responsibilities and achievements..." required onchange="updateExperience(${id})"></textarea>
                <button type="button" class="enhance-btn" onclick="enhanceJobDescription(${id})">✨ Enhance with AI</button>
            </div>
        </div>
    `;
    
    experienceList.insertAdjacentHTML('beforeend', experienceHTML);
    
    // Add to resumeData
    resumeData.experience.push({
        id: id,
        title: '',
        company: '',
        location: '',
        type: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
    });
    
    saveToLocalStorage();
}

// Update experience entry
function updateExperience(id) {
    const card = document.querySelector(`[data-id="${id}"]`);
    const inputs = card.querySelectorAll('input, textarea, select');
    
    const experienceIndex = resumeData.experience.findIndex(exp => exp.id === id);
    if (experienceIndex > -1) {
        inputs.forEach(input => {
            if (input.type === 'checkbox') {
                resumeData.experience[experienceIndex][input.name] = input.checked;
            } else {
                resumeData.experience[experienceIndex][input.name] = input.value;
            }
        });
        saveToLocalStorage();
    }
}

// Add project entry
function addProject() {
    const projectsList = document.getElementById('projects-list');
    const id = Date.now();
    
    const projectHTML = `
        <div class="item-card" data-id="${id}">
            <button type="button" class="remove-btn" onclick="removeItem(this, 'projects', ${id})">×</button>
            <div class="form-row">
                <div class="form-group">
                    <label>Project Name *</label>
                    <input type="text" name="name" required onchange="updateProject(${id})">
                </div>
                <div class="form-group">
                    <label>Technologies Used</label>
                    <input type="text" name="technologies" placeholder="e.g., React, Node.js, MongoDB" onchange="updateProject(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Project URL</label>
                    <input type="url" name="url" placeholder="https://..." onchange="updateProject(${id})">
                </div>
                <div class="form-group">
                    <label>GitHub URL</label>
                    <input type="url" name="github" placeholder="https://github.com/..." onchange="updateProject(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="date" name="startDate" onchange="updateProject(${id})">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate" onchange="updateProject(${id})">
                </div>
            </div>
            <div class="form-group">
                <label>Project Description *</label>
                <textarea name="description" rows="4" placeholder="Describe the project, your role, and key achievements..." required onchange="updateProject(${id})"></textarea>
                <button type="button" class="enhance-btn" onclick="enhanceProjectDescription(${id})">✨ Enhance with AI</button>
            </div>
        </div>
    `;
    
    projectsList.insertAdjacentHTML('beforeend', projectHTML);
    
    // Add to resumeData
    resumeData.projects.push({
        id: id,
        name: '',
        technologies: '',
        url: '',
        github: '',
        startDate: '',
        endDate: '',
        description: ''
    });
    
    saveToLocalStorage();
}

// Update project entry
function updateProject(id) {
    const card = document.querySelector(`[data-id="${id}"]`);
    const inputs = card.querySelectorAll('input, textarea');
    
    const projectIndex = resumeData.projects.findIndex(proj => proj.id === id);
    if (projectIndex > -1) {
        inputs.forEach(input => {
            resumeData.projects[projectIndex][input.name] = input.value;
        });
        saveToLocalStorage();
    }
}

// Remove item from any section
function removeItem(button, section, id) {
    button.parentElement.remove();
    resumeData[section] = resumeData[section].filter(item => item.id !== id);
    saveToLocalStorage();
}

// AI Enhancement functions
async function enhanceField(field) {
    const input = document.getElementById(field);
    const originalText = input.value;
    
    if (!originalText.trim()) {
        showNotification('Please enter some text first before enhancing.', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/enhance`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: originalText,
                field: field
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            input.value = data.enhancedText;
            savePersonalInfo(); // Update the resume data
            showNotification('Text enhanced successfully!', 'success');
        } else {
            showNotification('Enhancement failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Enhancement error:', error);
        showNotification('Enhancement service unavailable.', 'error');
    }
    
    showLoading(false);
}

async function enhanceJobDescription(id) {
    const card = document.querySelector(`[data-id="${id}"]`);
    const textarea = card.querySelector('textarea[name="description"]');
    const originalText = textarea.value;
    
    if (!originalText.trim()) {
        showNotification('Please enter a job description first before enhancing.', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/enhance`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: originalText,
                field: 'jobDescription'
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            textarea.value = data.enhancedText;
            updateExperience(id);
            showNotification('Job description enhanced successfully!', 'success');
        } else {
            showNotification('Enhancement failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Enhancement error:', error);
        showNotification('Enhancement service unavailable.', 'error');
    }
    
    showLoading(false);
}

async function enhanceProjectDescription(id) {
    const card = document.querySelector(`[data-id="${id}"]`);
    const textarea = card.querySelector('textarea[name="description"]');
    const originalText = textarea.value;
    
    if (!originalText.trim()) {
        showNotification('Please enter a project description first before enhancing.', 'error');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/enhance`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                text: originalText,
                field: 'projectDescription'
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            textarea.value = data.enhancedText;
            updateProject(id);
            showNotification('Project description enhanced successfully!', 'success');
        } else {
            showNotification('Enhancement failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Enhancement error:', error);
        showNotification('Enhancement service unavailable.', 'error');
    }
    
    showLoading(false);
}

// Generate resume preview
function generatePreview() {

    const fullName = document.getElementById("fullName")?.value || "";
    const email = document.getElementById("email")?.value || "";
    const phone = document.getElementById("phone")?.value || "";
    const city = document.getElementById("city")?.value || "";
    const country = document.getElementById("country")?.value || "";
    const linkedin = document.getElementById("linkedin")?.value || "";
    const github = document.getElementById("github")?.value || "";
    const summary = document.getElementById("summary")?.value || "";

     const previewHTML = `
        <div class="resume-container">
            <h1>${fullName}</h1>
            <p><strong>Email:</strong> ${email} | <strong>Phone:</strong> ${phone}</p>
            <p><strong>Location:</strong> ${city}, ${country}</p>
            <p><strong>LinkedIn:</strong> ${linkedin}</p>
            <p><strong>GitHub:</strong> ${github}</p>

            <h2>Professional Summary</h2>
            <p>${summary}</p>
        </div>
    `;

    // Insert into preview div
    document.getElementById("resume-preview").innerHTML = previewHTML;
    saveAllData();
    
    const preview = document.getElementById('resume-preview');
    const { personal, education, experience, projects, skills } = resumeData;
    
    let html = `
        <h1>${personal.fullName || 'Your Name'}</h1>
        <div class="contact-info">
            <div>
                ${personal.email || 'email@example.com'} | ${personal.phone || '+1234567890'}
            </div>
            <div>
                ${personal.city ? personal.city + ', ' : ''}${personal.country || ''}
            </div>
        </div>
    `;
    
    if (personal.linkedin || personal.github) {
        html += `<div class="contact-info">`;
        if (personal.linkedin) {
            html += `<div>LinkedIn: ${personal.linkedin}</div>`;
        }
        if (personal.github) {
            html += `<div>GitHub: ${personal.github}</div>`;
        }
        html += `</div>`;
    }
    
    if (personal.summary) {
        html += `
            <div class="section">
                <div class="section-title">Professional Summary</div>
                <p>${personal.summary}</p>
            </div>
        `;
    }
    
    if (experience.length > 0) {
        html += `<div class="section">
            <div class="section-title">Experience</div>`;
        experience.forEach(exp => {
            const endDate = exp.current ? 'Present' : (exp.endDate || '');
            html += `
                <div class="item">
                    <div class="item-header">
                        <div>
                            <div class="item-title">${exp.title}</div>
                            <div class="item-subtitle">${exp.company}${exp.location ? ', ' + exp.location : ''}</div>
                        </div>
                        <div class="item-date">${exp.startDate || ''} - ${endDate}</div>
                    </div>
                    ${exp.description ? `<div class="item-description">${exp.description}</div>` : ''}
                </div>
            `;
        });
        html += `</div>`;
    }
    
    if (projects.length > 0) {
        html += `<div class="section">
            <div class="section-title">Projects</div>`;
        projects.forEach(proj => {
            html += `
                <div class="item">
                    <div class="item-header">
                        <div>
                            <div class="item-title">${proj.name}</div>
                            ${proj.technologies ? `<div class="item-subtitle">Technologies: ${proj.technologies}</div>` : ''}
                        </div>
                        <div class="item-date">${proj.startDate || ''} - ${proj.endDate || ''}</div>
                    </div>
                    ${proj.description ? `<div class="item-description">${proj.description}</div>` : ''}
                    <div style="margin-top: 8px;">
                        ${proj.url ? `<a href="${proj.url}" target="_blank" style="color: #3498db; margin-right: 15px;">Live Demo</a>` : ''}
                        ${proj.github ? `<a href="${proj.github}" target="_blank" style="color: #3498db;">GitHub</a>` : ''}
                    </div>
                </div>
            `;
        });
        html += `</div>`;
    }
    
    if (education.length > 0) {
        html += `<div class="section">
            <div class="section-title">Education</div>`;
        education.forEach(edu => {
            html += `
                <div class="item">
                    <div class="item-header">
                        <div>
                            <div class="item-title">${edu.degree}${edu.field ? ' in ' + edu.field : ''}</div>
                            <div class="item-subtitle">${edu.institution}</div>
                        </div>
                        <div class="item-date">${edu.startDate || ''} - ${edu.endDate || ''}</div>
                    </div>
                    ${edu.grade ? `<div style="margin-top: 5px;">Grade: ${edu.grade}</div>` : ''}
                    ${edu.description ? `<div class="item-description">${edu.description}</div>` : ''}
                </div>
            `;
        });
        html += `</div>`;
    }
    
    if (skills.technicalSkills || skills.softSkills || skills.languages) {
        html += `<div class="section">
            <div class="section-title">Skills</div>`;
        
        if (skills.technicalSkills) {
            html += `<div style="margin-bottom: 15px;">
                <strong>Technical Skills:</strong>
                <div class="skills-list">
                    ${skills.technicalSkills.split(',').map(skill => 
                        `<span class="skill-tag">${skill.trim()}</span>`
                    ).join('')}
                </div>
            </div>`;
        }
        
        if (skills.softSkills) {
            html += `<div style="margin-bottom: 15px;">
                <strong>Soft Skills:</strong>
                <div class="skills-list">
                    ${skills.softSkills.split(',').map(skill => 
                        `<span class="skill-tag">${skill.trim()}</span>`
                    ).join('')}
                </div>
            </div>`;
        }
        
        if (skills.languages) {
            html += `<div>
                <strong>Languages:</strong>
                <div style="margin-top: 5px;">${skills.languages}</div>
            </div>`;
        }
        
        html += `</div>`;
    }
    
    preview.innerHTML = html;
}

// Save all form data
function saveAllData() {
    savePersonalInfo();
    saveSkillsInfo();
    // Education, experience, and projects are saved automatically on change
}

// Download PDF
async function downloadPDF() {

    const element = document.getElementById("resume-preview");
    const opt = {
        margin:       0.5,
        filename:     'resume.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
    saveAllData();
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/generate-pdf`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(resumeData)
        });
        
        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${resumeData.personal.fullName || 'Resume'}_Resume.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            showNotification('PDF downloaded successfully!', 'success');
        } else {
            showNotification('Failed to generate PDF. Please try again.', 'error');
        }
    } catch (error) {
        console.error('PDF generation error:', error);
        showNotification('PDF generation service unavailable.', 'error');
    }
    
    showLoading(false);
}

// Save resume to server
async function saveResume() {
    saveAllData();
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/save-resume`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(resumeData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification(`Resume saved successfully! ID: ${data.resumeId}`, 'success');
            localStorage.setItem('lastResumeId', data.resumeId);
        } else {
            showNotification('Failed to save resume. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Save resume error:', error);
        showNotification('Save service unavailable.', 'error');
    }
    
    showLoading(false);
}

// Load resume from server
async function loadResume() {
    const resumeId = prompt('Enter your resume ID:');
    if (!resumeId) return;
    
    showLoading(true);
    
    try {
        const response = await fetch(`${API_BASE}/load-resume/${resumeId}`);
        const data = await response.json();
        
        if (data.success) {
            resumeData = data.resumeData;
            populateForm();
            showNotification('Resume loaded successfully!', 'success');
        } else {
            showNotification('Resume not found. Please check your ID.', 'error');
        }
    } catch (error) {
        console.error('Load resume error:', error);
        showNotification('Load service unavailable.', 'error');
    }
    
    showLoading(false);
}

// Populate form with loaded data
function populateForm() {
    // Populate personal information
    Object.keys(resumeData.personal).forEach(key => {
        const input = document.getElementById(key);
        if (input) {
            input.value = resumeData.personal[key];
        }
    });
    
    // Populate skills
    Object.keys(resumeData.skills).forEach(key => {
        const input = document.getElementById(key);
        if (input) {
            input.value = resumeData.skills[key];
        }
    });
    
    // Clear and populate education
    document.getElementById('education-list').innerHTML = '';
    resumeData.education.forEach(edu => {
        addEducationItem(edu);
    });
    
    // Clear and populate experience
    document.getElementById('experience-list').innerHTML = '';
    resumeData.experience.forEach(exp => {
        addExperienceItem(exp);
    });
    
    // Clear and populate projects
    document.getElementById('projects-list').innerHTML = '';
    resumeData.projects.forEach(proj => {
        addProjectItem(proj);
    });
}

// Helper functions to add items with data
function addEducationItem(data) {
    const educationList = document.getElementById('education-list');
    const id = data.id || Date.now();
    
    const educationHTML = `
        <div class="item-card" data-id="${id}">
            <button type="button" class="remove-btn" onclick="removeItem(this, 'education', ${id})">×</button>
            <div class="form-row">
                <div class="form-group">
                    <label>Institution Name *</label>
                    <input type="text" name="institution" value="${data.institution || ''}" required onchange="updateEducation(${id})">
                </div>
                <div class="form-group">
                    <label>Degree *</label>
                    <input type="text" name="degree" value="${data.degree || ''}" required onchange="updateEducation(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Field of Study</label>
                    <input type="text" name="field" value="${data.field || ''}" onchange="updateEducation(${id})">
                </div>
                <div class="form-group">
                    <label>Grade/GPA</label>
                    <input type="text" name="grade" value="${data.grade || ''}" onchange="updateEducation(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="date" name="startDate" value="${data.startDate || ''}" onchange="updateEducation(${id})">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate" value="${data.endDate || ''}" onchange="updateEducation(${id})">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea name="description" rows="3" placeholder="Achievements, relevant coursework, etc." onchange="updateEducation(${id})">${data.description || ''}</textarea>
            </div>
        </div>
    `;
    
    educationList.insertAdjacentHTML('beforeend', educationHTML);
}

function addExperienceItem(data) {
    const experienceList = document.getElementById('experience-list');
    const id = data.id || Date.now();
    
    const experienceHTML = `
        <div class="item-card" data-id="${id}">
            <button type="button" class="remove-btn" onclick="removeItem(this, 'experience', ${id})">×</button>
            <div class="form-row">
                <div class="form-group">
                    <label>Job Title *</label>
                    <input type="text" name="title" value="${data.title || ''}" required onchange="updateExperience(${id})">
                </div>
                <div class="form-group">
                    <label>Company *</label>
                    <input type="text" name="company" value="${data.company || ''}" required onchange="updateExperience(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Location</label>
                    <input type="text" name="location" value="${data.location || ''}" onchange="updateExperience(${id})">
                </div>
                <div class="form-group">
                    <label>Employment Type</label>
                    <select name="type" onchange="updateExperience(${id})">
                        <option value="">Select type</option>
                        <option value="Full-time" ${data.type === 'Full-time' ? 'selected' : ''}>Full-time</option>
                        <option value="Part-time" ${data.type === 'Part-time' ? 'selected' : ''}>Part-time</option>
                        <option value="Contract" ${data.type === 'Contract' ? 'selected' : ''}>Contract</option>
                        <option value="Internship" ${data.type === 'Internship' ? 'selected' : ''}>Internship</option>
                        <option value="Freelance" ${data.type === 'Freelance' ? 'selected' : ''}>Freelance</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="date" name="startDate" value="${data.startDate || ''}" onchange="updateExperience(${id})">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate" value="${data.endDate || ''}" onchange="updateExperience(${id})">
                    <label style="margin-top: 5px;">
                        <input type="checkbox" name="current" ${data.current ? 'checked' : ''} onchange="updateExperience(${id})"> Currently working here
                    </label>
                </div>
            </div>
            <div class="form-group">
                <label>Job Description *</label>
                <textarea name="description" rows="4" placeholder="Describe your responsibilities and achievements..." required onchange="updateExperience(${id})">${data.description || ''}</textarea>
                <button type="button" class="enhance-btn" onclick="enhanceJobDescription(${id})">✨ Enhance with AI</button>
            </div>
        </div>
    `;
    
    experienceList.insertAdjacentHTML('beforeend', experienceHTML);
}

function addProjectItem(data) {
    const projectsList = document.getElementById('projects-list');
    const id = data.id || Date.now();
    
    const projectHTML = `
        <div class="item-card" data-id="${id}">
            <button type="button" class="remove-btn" onclick="removeItem(this, 'projects', ${id})">×</button>
            <div class="form-row">
                <div class="form-group">
                    <label>Project Name *</label>
                    <input type="text" name="name" value="${data.name || ''}" required onchange="updateProject(${id})">
                </div>
                <div class="form-group">
                    <label>Technologies Used</label>
                    <input type="text" name="technologies" value="${data.technologies || ''}" placeholder="e.g., React, Node.js, MongoDB" onchange="updateProject(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Project URL</label>
                    <input type="url" name="url" value="${data.url || ''}" placeholder="https://..." onchange="updateProject(${id})">
                </div>
                <div class="form-group">
                    <label>GitHub URL</label>
                    <input type="url" name="github" value="${data.github || ''}" placeholder="https://github.com/..." onchange="updateProject(${id})">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="date" name="startDate" value="${data.startDate || ''}" onchange="updateProject(${id})">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="date" name="endDate" value="${data.endDate || ''}" onchange="updateProject(${id})">
                </div>
            </div>
            <div class="form-group">
                <label>Project Description *</label>
                <textarea name="description" rows="4" placeholder="Describe the project, your role, and key achievements..." required onchange="updateProject(${id})">${data.description || ''}</textarea>
                <button type="button" class="enhance-btn" onclick="enhanceProjectDescription(${id})">✨ Enhance with AI</button>
            </div>
        </div>
    `;
    
    projectsList.insertAdjacentHTML('beforeend', projectHTML);
}

// Local storage functions
function saveToLocalStorage() {
    localStorage.setItem('resumeData', JSON.stringify(resumeData));
}

function loadResumeFromStorage() {
    const saved = localStorage.getItem('resumeData');
    if (saved) {
        try {
            resumeData = JSON.parse(saved);
            populateForm();
        } catch (error) {
            console.error('Error loading from localStorage:', error);
        }
    }
}

// Utility functions
function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.add('show');
    } else {
        overlay.classList.remove('show');
    }
}

function showNotification(message, type) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 5000);
}