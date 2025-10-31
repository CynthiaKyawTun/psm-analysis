import * as fs from 'fs';
import { maxHeaderSize } from 'http';

interface SurveyResponse{
    tooExpensive: number;
    expensive: number;
    cheap: number;
    tooCheap: number;
}

class PsmAnalysis{ 
    public responses: SurveyResponse[] = [];

    // converting txt to no.
    private parsePrice(values: string): number{
        const price = parseFloat(values.replace(/[^\d.-]/g,''));
        return isNaN(price) ? 0 : price;
    }

    public loadFormCSV(filename : string): void{
        try{
            const CsvData = fs.readFileSync(filename,'utf-8');
            const lines = CsvData.trim().split('\n');

            console.log (`Found ${lines.length -1} lines in survey response`);

            for (let i = 1; i < lines.length; i++) {
                const values = lines[i].split(',').map(v => v.trim());

                if (values.length >=4){
                    const response: SurveyResponse = {
                        tooExpensive: this.parsePrice(values[0]),  
                        expensive: this.parsePrice(values[1]),     
                        cheap: this.parsePrice(values[2]),         
                        tooCheap: this.parsePrice(values[3]) 
                    };

                    // adding only valid data greater than 0
                    if (response.tooExpensive > 0 && 
                        response.expensive > 0 && 
                        response. cheap> 0 &&
                        response.tooCheap > 0) {
                            this.responses.push(response);
                        }
                }
            }
        }catch (error){
            console.error ('Error reading CSV file : ', error);
            process.exit(1);
        }
    }
    public analyze (): void {
        if (this.responses.length === 0){
            console.error('No data to analyze!');
            return;
        }
        console.log (`\n === PSM Analysis ===`);

        const tooExpensivePrice = [...this.responses.map(r => r.tooExpensive)].sort((a, b) => a - b);
        const expensivePrice = [...this.responses.map(r => r.expensive)].sort((a,b) => a - b);
        const cheapPrice = [...this.responses.map(r => r.cheap)].sort((a,b) => a - b);
        const tooCheapPrice = [...this.responses.map(r => r.tooCheap)].sort((a,b) => a - b); 
        
        const getMid = (arr: number[]) => {
            const mid = Math.floor(arr.length / 2);
            if (arr.length % 2 === 0) {
                return (arr[mid - 1] + arr[mid]) / 2;
            } else {
                return arr[mid];
            }
        };

        const maximumPrice = getMid(tooExpensivePrice);
        const compromisePrice = getMid(expensivePrice);
        const idealPrice = getMid(cheapPrice);
        const minimumPrice = getMid(tooCheapPrice);

        console.log(`Maximum Price : ${Math.round(minimumPrice)} yen`);
        console.log(`Compromise Price : ${Math.round(compromisePrice)} yen`);
        console.log(`Ideal Price : ${Math.round(idealPrice)} yen`);
        console.log(`Minimum price  : ${ Math.round(maximumPrice)} yen`);

    
    }

}

function main(): void{
    const analyzer = new PsmAnalysis();

    analyzer.loadFormCSV('PSMrawdata.csv');

    analyzer.analyze();

    console.log(`\n Analysis Completed!`);
}

main();
