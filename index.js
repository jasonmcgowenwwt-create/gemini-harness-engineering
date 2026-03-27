import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import dotenv from 'dotenv';
import { runEvaluation } from './src/runners/evalPipeline.js';

// Load environment variables
dotenv.config();

async function main() {
    const argv = yargs(hideBin(process.argv))
        .option('dataset', {
            type: 'string',
            description: 'Path to the dataset JSONL file',
            demandOption: true
        })
        .option('model', {
            type: 'string',
            description: 'Gemini model to use',
            default: 'gemini-2.5-flash'
        })
        .option('output', {
            type: 'string',
            description: 'Output results file',
            default: 'results/eval_results.json'
        })
        .help()
        .alias('help', 'h')
        .parse();

    if (!process.env.GEMINI_API_KEY) {
        console.warn("Warning: GEMINI_API_KEY environment variable not set. Please set it in .env file.");
    }

    try {
        await runEvaluation(
            argv.dataset,
            argv.model,
            argv.output
        );
    } catch (error) {
        console.error("Evaluation failed:", error);
        process.exit(1);
    }
}

main();
