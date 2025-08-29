const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const puppeteer = require('puppeteer');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public'));
//Serve static fies
app.use(express.static(__dirname));
//Serve frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "resume_builder_frontend.html"));
});

// Ensure data directory exists
const DATA_DIR = path.join(__dirname, 'data');
const ensureDataDir = async () => {
    try {
        await fs.access(DATA_DIR);
    } catch (error) {
        await fs.mkdir(DATA_DIR, { recursive: true });
    }
};

// Initialize data directory
ensureDataDir();

// Mock AI enhancement service
const enhanceText = (text, field) => {
    const enhancements = {
        summary: (text) => {
            // Enhance professional summary
            const enhanced = text
                .replace(/\bi\b/gi, 'I')
                .replace(/\bmy\b/gi, 'my')
                .trim();
            
            if (!enhanced.endsWith('.')) {
                return enhanced + '.';
            }
            return `${enhanced} Proven track record of delivering high-quality results and driving organizational success through innovative solutions and collaborative leadership.`;
        },
        
        jobDescription: (text) => {
            // Enhance job description with action words
            const actionWords = [
                'Implemented', 'Developed', 'Led', 'Managed', 'Optimized', 
                'Designed', 'Collaborated', 'Achieved', 'Streamlined', 'Enhanced'
            ];
            
            let enhanced = text;
            const sentences = enhanced.split(/[.!?]+/).filter(s => s.trim());
            
            const improvedSentences = sentences.map(sentence => {
                sentence = sentence.trim();
                if (!sentence) return '';
                
                // Add bullet points if not present
                if (!sentence.startsWith('•') && !sentence.startsWith('-')) {
                    sentence = '• ' + sentence;
                }
                
                // Ensure sentence starts with action word
                const firstWord = sentence.replace(/^[•\-\s]*/, '').split(' ')[0];
                if (!actionWords.some(word => 
                    firstWord.toLowerCase().startsWith(word.toLowerCase())
                )) {
                    const randomAction = actionWords[Math.floor(Math.random() * actionWords.length)];
                    sentence = sentence.replace(/^([•\-\s]*)(.)/m, `$1${randomAction} $2`);
                }
                
                return sentence;
            });
            
            return improvedSentences.join('\n') + '\n• Consistently exceeded performance targets while maintaining high standards of quality and professionalism.';
        },
        
        projectDescription: (text) => {
            // Enhance project description
            let enhanced = text.trim();
            
            if (!enhanced.includes('technologies')) {
                enhanced += ' Built using modern technologies and best practices for optimal performance and maintainability.';
            }
            
            if (!enhanced.includes('impact') && !enhanced.includes('result')) {
                enhanced += ' This project resulted in improved user experience and demonstrated strong technical problem-solving skills.';
            }
            
            return enhanced;
        }
    };
    
    const enhancer = enhancements[field] || enhancements.summary;
    return enhancer(text);
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Enhance text using AI (mock service)
app.post('/api/enhance', async (req, res) => {
    try {
        const { text, field } = req.body;
        
        if (!text || !field) {
            return res.status(400).json({
                success: false,
                error: 'Text and field are required'
            });
        }
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const enhancedText = enhanceText(text, field);
        
        res.json({
            success: true,
            enhancedText: enhancedText
        });
    } catch (error) {
        console.error('Enhancement error:', error);
        res.status(500).json({
            success: false,
            error: 'Enhancement service error'
        });
    }
});

// Generate PDF
app.post('/api/generate-pdf', async (req, res) => {
    let browser;
    try {
        const resumeData = req.body;
        
        // Generate HTML content for PDF
        const htmlContent = generateResumeHTML(resumeData);
        
        // Launch Puppeteer
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        
        const page = await browser.newPage();
        
        // Set content and wait for it to load
        await page.setContent(htmlContent, {
            waitUntil: 'networkidle0'
        });
        
        // Generate PDF
        const pdf = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '0.75in',
                right: '0.75in',
                bottom: '0.75in',
                left: '0.75in'
            }
        });
        
        // Set response headers
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="resume.pdf"');
        res.setHeader('Content-Length', pdf.length);
        
        // Send PDF
        res.send(pdf);
        
    } catch (error) {
        console.error('PDF generation error:', error);
        res.status(500).json({
            success: false,
            error: 'PDF generation failed'
        });
    } finally {
        if (browser) {
            await browser.close();
        }
    }
});

// Save resume
app.post('/api/save-resume', async (req, res) => {
    try {
        const resumeData = req.body;
        const resumeId = uuidv4();
        const filename = `resume_${resumeId}.json`;
        const filepath = path.join(DATA_DIR, filename);
        
        // Add metadata
        const dataToSave = {
            ...resumeData,
            id: resumeId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        await fs.writeFile(filepath, JSON.stringify(dataToSave, null, 2));
        
        res.json({
            success: true,
            resumeId: resumeId,
            message: 'Resume saved successfully'
        });
    } catch (error) {
        console.error('Save resume error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to save resume'
        });
    }
});

// Load resume
app.get('/api/load-resume/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const filename = `resume_${id}.json`;
        const filepath = path.join(DATA_DIR, filename);
        
        const data = await fs.readFile(filepath, 'utf8');
        const resumeData = JSON.parse(data);
        
        res.json({
            success: true,
            resumeData: resumeData,
            message: 'Resume loaded successfully'
        });
    } catch (error) {
        console.error('Load resume error:', error);
        res.status(404).json({
            success: false,
            error: 'Resume not found'
        });
    }
});

// Generate HTML content for PDF
function generateResumeHTML(resumeData) {
    const { personal, education, experience, projects, skills } = resumeData;
    
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Resume - ${personal.fullName || 'Professional Resume'}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Georgia', 'Times New Roman', serif;
            line-height: 1.6;
            color: #333;
            font-size: 11pt;
        }
        
        .resume-container {
            max-width: 8.5in;
            margin: 0 auto;
            padding: 0.5in;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #2c3e50;
            padding-bottom: 20px;
        }
        
        .name {
            font-size: 28pt;
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 10px;
        }
        
        .contact-info {
            font-size: 10pt;
            color: #555;
            line-height: 1.4;
        }
        
        .contact-info div {
            margin-bottom: 5px;
        }
        
        .section {
            margin-bottom: 25px;
        }
        
        .section-title {
            font-size: 14pt;
            font-weight: bold;
            color: #2c3e50;
            text-transform: uppercase;
            border-bottom: 1px solid #3498db;
            margin-bottom: 15px;
            padding-bottom: 5px;
        }
        
        .item {
            margin-bottom: 15px;
            page-break-inside: avoid;
        }
        
        .item-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 5px;
        }
        
        .item-title {
            font-weight: bold;
            font-size: 12pt;
            color: #2c3e50;
        }
        
        .item-subtitle {
            color: #3498db;
            font-style: italic;
            font-size: 11pt;
        }
        
        .item-date {
            color: #666;
            font-size: 10pt;
            white-space: nowrap;
        }
        
        .item-description {
            margin-top: 8px;
            color: #555;
            text-align: justify;
        }
        
        .item-description ul {
            margin-left: 20px;
            margin-top: 5px;
        }
        
        .item-description li {
            margin-bottom: 3px;
        }
        
        .skills-section {
            display: flex;
            flex-wrap: wrap;
            gap: 15px;
        }
        
        .skill-category {
            flex: 1;
            min-width: 200px;
        }
        
        .skill-category h4 {
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 8px;
        }
        
        .skills-list {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
        }
        
        .skill-tag {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            padding: 3px 8px;
            border-radius: 3px;
            font-size: 9pt;
            color: #495057;
        }
        
        .summary {
            text-align: justify;
            font-size: 11pt;
            line-height: 1.6;
            color: #555;
        }
        
        .links {
            margin-top: 5px;
        }
        
        .links a {
            color: #3498db;
            text-decoration: none;
            margin-right: 15px;
            font-size: 10pt;
        }
        
        @media print {
            body { print-color-adjust: exact; }
            .resume-container { padding: 0; }
        }
    </style>
</head>
<body>
    <div class="resume-container">
        <!-- Header -->
        <div class="header">
            <div class="name">${personal.fullName || 'Your Name'}</div>
            <div class="contact-info">
                <div>${personal.email || 'email@example.com'} • ${personal.phone || '+1234567890'}</div>
                ${personal.city || personal.country ? `<div>${personal.city ? personal.city + ', ' : ''}${personal.country || ''}</div>` : ''}
                ${personal.linkedin || personal.github ? `
                    <div>
                        ${personal.linkedin ? `LinkedIn: ${personal.linkedin}` : ''}
                        ${personal.linkedin && personal.github ? ' • ' : ''}
                        ${personal.github ? `GitHub: ${personal.github}` : ''}
                    </div>
                ` : ''}
            </div>
        </div>
        
        <!-- Professional Summary -->
        ${personal.summary ? `
            <div class="section">
                <div class="section-title">Professional Summary</div>
                <div class="summary">${personal.summary}</div>
            </div>
        ` : ''}
        
        <!-- Experience -->
        ${experience && experience.length > 0 ? `
            <div class="section">
                <div class="section-title">Professional Experience</div>
                ${experience.map(exp => `
                    <div class="item">
                        <div class="item-header">
                            <div>
                                <div class="item-title">${exp.title || ''}</div>
                                <div class="item-subtitle">${exp.company || ''}${exp.location ? ', ' + exp.location : ''}</div>
                            </div>
                            <div class="item-date">
                                ${exp.startDate || ''} - ${exp.current ? 'Present' : (exp.endDate || '')}
                            </div>
                        </div>
                        ${exp.description ? `
                            <div class="item-description">
                                ${exp.description.split('\n').map(line => {
                                    line = line.trim();
                                    if (line.startsWith('•') || line.startsWith('-')) {
                                        return line;
                                    }
                                    return line ? '• ' + line : '';
                                }).filter(line => line).join('<br>')}
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        ` : ''}
        
        <!-- Projects -->
        ${projects && projects.length > 0 ? `
            <div class="section">
                <div class="section-title">Key Projects</div>
                ${projects.map(proj => `
                    <div class="item">
                        <div class="item-header">
                            <div>
                                <div class="item-title">${proj.name || ''}</div>
                                ${proj.technologies ? `<div class="item-subtitle">Technologies: ${proj.technologies}</div>` : ''}
                            </div>
                            <div class="item-date">
                                ${proj.startDate || ''} - ${proj.endDate || ''}
                            </div>
                        </div>
                        ${proj.description ? `<div class="item-description">${proj.description}</div>` : ''}
                        ${proj.url || proj.github ? `
                            <div class="links">
                                ${proj.url ? `<a href="${proj.url}">Live Demo</a>` : ''}
                                ${proj.github ? `<a href="${proj.github}">GitHub Repository</a>` : ''}
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        ` : ''}
        
        <!-- Education -->
        ${education && education.length > 0 ? `
            <div class="section">
                <div class="section-title">Education</div>
                ${education.map(edu => `
                    <div class="item">
                        <div class="item-header">
                            <div>
                                <div class="item-title">${edu.degree || ''}${edu.field ? ' in ' + edu.field : ''}</div>
                                <div class="item-subtitle">${edu.institution || ''}</div>
                            </div>
                            <div class="item-date">
                                ${edu.startDate || ''} - ${edu.endDate || ''}
                            </div>
                        </div>
                        ${edu.grade ? `<div style="margin-top: 5px; font-weight: bold;">Grade: ${edu.grade}</div>` : ''}
                        ${edu.description ? `<div class="item-description">${edu.description}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        ` : ''}
        
        <!-- Skills -->
        ${skills && (skills.technicalSkills || skills.softSkills || skills.languages) ? `
            <div class="section">
                <div class="section-title">Skills & Competencies</div>
                <div class="skills-section">
                    ${skills.technicalSkills ? `
                        <div class="skill-category">
                            <h4>Technical Skills</h4>
                            <div class="skills-list">
                                ${skills.technicalSkills.split(',').map(skill => 
                                    `<span class="skill-tag">${skill.trim()}</span>`
                                ).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${skills.softSkills ? `
                        <div class="skill-category">
                            <h4>Core Competencies</h4>
                            <div class="skills-list">
                                ${skills.softSkills.split(',').map(skill => 
                                    `<span class="skill-tag">${skill.trim()}</span>`
                                ).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${skills.languages ? `
                        <div class="skill-category">
                            <h4>Languages</h4>
                            <div style="margin-top: 5px; color: #555;">${skills.languages}</div>
                        </div>
                    ` : ''}
                </div>
            </div>
        ` : ''}
    </div>
</body>
</html>
    `;
}

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Resume Builder Server running on port ${PORT}`);
    console.log(`📝 Access the application at: http://localhost:${PORT}`);
    console.log(`💾 Resume data will be stored in: ${DATA_DIR}`);
});