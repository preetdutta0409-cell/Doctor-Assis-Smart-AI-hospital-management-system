/**
 * Rule-Based Symptom Analyzer
 * NO EXTERNAL API - Pure local logic
 * Analyzes symptoms using keyword matching and severity rules
 */

// Symptom rules database
const symptomRules = [
    {
        keywords: ['fever', 'cough', 'cold', 'runny nose', 'sneeze'],
        condition: 'Common Cold / Flu',
        severity: 'medium',
        advice: 'Rest well, drink plenty of fluids, and take over-the-counter medication. If symptoms persist beyond 5 days or worsen, consult a doctor.'
    },
    {
        keywords: ['chest pain', 'heart', 'cardiac'],
        condition: 'Possible Cardiac Issue',
        severity: 'high',
        advice: 'URGENT: Please consult a doctor immediately. Chest pain can be serious and requires immediate medical attention.'
    },
    {
        keywords: ['headache', 'head pain'],
        condition: 'Headache',
        severity: 'low',
        advice: 'Rest in a quiet, dark room. Stay hydrated. If severe or persistent, consult a doctor.'
    },
    {
        keywords: ['stomach', 'abdominal', 'belly', 'nausea', 'vomit'],
        condition: 'Gastrointestinal Issue',
        severity: 'medium',
        advice: 'Avoid spicy and oily foods. Stay hydrated. If severe pain or persistent vomiting, consult a doctor.'
    },
    {
        keywords: ['breathing', 'shortness of breath', 'difficulty breathing', 'asthma'],
        condition: 'Respiratory Distress',
        severity: 'high',
        advice: 'URGENT: Difficulty breathing requires immediate medical attention. Please consult a doctor or visit emergency.'
    },
    {
        keywords: ['diabetes', 'blood sugar', 'high sugar'],
        condition: 'Diabetes Related',
        severity: 'medium',
        advice: 'Monitor your blood sugar levels regularly. Maintain a healthy diet and exercise. Consult your doctor for medication adjustment if needed.'
    },
    {
        keywords: ['hypertension', 'high blood pressure', 'bp'],
        condition: 'Hypertension',
        severity: 'medium',
        advice: 'Monitor your blood pressure regularly. Reduce salt intake, exercise, and manage stress. Consult your doctor for medication.'
    },
    {
        keywords: ['injury', 'wound', 'cut', 'bleeding'],
        condition: 'Physical Injury',
        severity: 'medium',
        advice: 'Clean the wound with antiseptic. Apply bandage. If bleeding is severe or wound is deep, seek immediate medical attention.'
    },
    {
        keywords: ['joint', 'arthritis', 'pain in joints'],
        condition: 'Joint Pain / Arthritis',
        severity: 'low',
        advice: 'Apply warm compress. Gentle exercise may help. If pain persists or worsens, consult a doctor.'
    },
    {
        keywords: ['back pain', 'backache', 'spine'],
        condition: 'Back Pain',
        severity: 'low',
        advice: 'Rest and apply ice/heat. Maintain good posture. If pain persists or is severe, consult a doctor.'
    },
    {
        keywords: ['skin', 'rash', 'allergy', 'itch'],
        condition: 'Skin Allergy / Rash',
        severity: 'low',
        advice: 'Avoid scratching. Apply anti-itch cream. If severe or spreading, consult a doctor.'
    },
    {
        keywords: ['dizziness', 'vertigo', 'fainting'],
        condition: 'Dizziness / Vertigo',
        severity: 'medium',
        advice: 'Sit or lie down immediately. Stay hydrated. If frequent or severe, consult a doctor.'
    }
];

/**
 * Analyze symptoms and return condition, severity, and advice
 * @param {string} symptoms - Patient's symptom description
 * @returns {object} Analysis result
 */
function analyzeSymptoms(symptoms) {
    if (!symptoms || typeof symptoms !== 'string') {
        return {
            condition: 'Unable to analyze',
            severity: 'low',
            advice: 'Please describe your symptoms in detail for better analysis.'
        };
    }

    const symptomsLower = symptoms.toLowerCase();
    let bestMatch = null;
    let maxMatches = 0;

    // Find the rule with the most keyword matches
    for (const rule of symptomRules) {
        let matchCount = 0;
        for (const keyword of rule.keywords) {
            if (symptomsLower.includes(keyword.toLowerCase())) {
                matchCount++;
            }
        }

        if (matchCount > maxMatches) {
            maxMatches = matchCount;
            bestMatch = rule;
        }
    }

    // If no matches found, return a default response
    if (!bestMatch || maxMatches === 0) {
        return {
            condition: 'General Health Concern',
            severity: 'medium',
            advice: 'Your symptoms are noted. Please consult a doctor for proper diagnosis and treatment.',
            matchedKeywords: []
        };
    }

    // Return the best match
    return {
        condition: bestMatch.condition,
        severity: bestMatch.severity,
        advice: bestMatch.advice,
        matchedKeywords: bestMatch.keywords.filter(kw =>
            symptomsLower.includes(kw.toLowerCase())
        )
    };
}

/**
 * Get estimated consultation time based on severity
 * @param {string} severity - Severity level (low/medium/high)
 * @returns {number} Estimated time in minutes
 */
function getConsultationTime(severity) {
    const timeMap = {
        low: 5,
        medium: 10,
        high: 20
    };
    return timeMap[severity] || 10;
}

/**
 * Get suggested doctor specialty based on analyzed condition
 * @param {string} condition - Analyzed condition from symptoms
 * @returns {string} Suggested medical specialty
 */
function getSuggestedSpecialty(condition) {
    const specialtyMap = {
        'Common Cold / Flu': 'General Physician',
        'Possible Cardiac Issue': 'Cardiologist',
        'Headache': 'General Physician',
        'Gastrointestinal Issue': 'Gastroenterologist',
        'Respiratory Distress': 'Pulmonologist',
        'Diabetes Related': 'Endocrinologist',
        'Hypertension': 'Cardiologist',
        'Physical Injury': 'General Physician',
        'Joint Pain / Arthritis': 'Orthopedic',
        'Back Pain': 'Orthopedic',
        'Skin Allergy / Rash': 'Dermatologist',
        'Dizziness / Vertigo': 'Neurologist',
        'General Health Concern': 'General Physician'
    };

    return specialtyMap[condition] || 'General Physician';
}

module.exports = {
    analyzeSymptoms,
    getConsultationTime,
    getSuggestedSpecialty
};
