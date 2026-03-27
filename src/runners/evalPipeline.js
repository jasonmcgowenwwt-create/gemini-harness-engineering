import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { AsyncGeminiClient } from '../clients/geminiClient.js';
import { evaluateExactMatch } from '../evaluators/exactMatch.js';

async function processItem(item, client) {
    const prompt = item.prompt || "";
    const groundTruth = item.expected_output || "";
    
    try {
        const prediction = await client.generateResponseWithRetry(prompt);
        const evalResult = evaluateExactMatch(prediction, groundTruth);
        
        return {
            input: prompt,
            expected_output: groundTruth,
            prediction: prediction,
            score: evalResult.score,
            error: null
        };
    } catch (error) {
        return {
            input: prompt,
            expected_output: groundTruth,
            prediction: null,
            score: 0.0,
            error: error.message
        };
    }
}

export async function runEvaluation(datasetPath, modelName, outputPath) {
    if (!fs.existsSync(datasetPath)) {
        console.error(`Dataset not found at ${datasetPath}`);
        return;
    }

    // Load dataset (assuming JSONL)
    const dataset = [];
    const fileStream = fs.createReadStream(datasetPath);
    const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
    });

    for await (const line of rl) {
        if (line.trim()) {
            try {
                dataset.push(JSON.parse(line));
            } catch (e) {
                console.warn(`Skipping invalid JSON line: ${line}`);
            }
        }
    }
                
    console.log(`Loaded ${dataset.length} examples. Starting evaluation with ${modelName}...`);
    
    const client = new AsyncGeminiClient(modelName);
    
    // Run evaluations concurrently
    const tasks = dataset.map(item => processItem(item, client));
    const results = await Promise.all(tasks);
    
    // Calculate aggregate metrics
    const validResults = results.filter(r => r.error === null);
    let averageScore = 0.0;
    
    if (validResults.length > 0) {
        const totalScore = validResults.reduce((sum, r) => sum + r.score, 0);
        averageScore = totalScore / validResults.length;
    }
        
    const summary = {
        model: modelName,
        total_examples: dataset.length,
        successful_examples: validResults.length,
        average_score: averageScore,
        results: results
    };
    
    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }
    
    // Save results
    fs.writeFileSync(outputPath, JSON.stringify(summary, null, 2), 'utf-8');
        
    console.log(`Evaluation complete. Average score: ${averageScore.toFixed(2)}`);
    console.log(`Results saved to ${outputPath}`);
}
