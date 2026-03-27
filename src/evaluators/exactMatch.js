/**
 * Evaluates if the prediction exactly matches the ground truth (case-insensitive, stripped).
 * 
 * @param {string} prediction - The model's prediction
 * @param {string} groundTruth - The expected output
 * @returns {Object} Evaluation result object
 */
export function evaluateExactMatch(prediction, groundTruth) {
    if (prediction === null || prediction === undefined) {
        return {
            score: 0.0,
            isMatch: false,
            prediction: null,
            groundTruth: groundTruth
        };
    }
        
    const predClean = prediction.trim().toLowerCase();
    const truthClean = groundTruth.trim().toLowerCase();
    
    const isMatch = predClean === truthClean;
    
    return {
        score: isMatch ? 1.0 : 0.0,
        isMatch: isMatch,
        prediction: prediction,
        groundTruth: groundTruth
    };
}
