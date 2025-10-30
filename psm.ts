import * as fs from 'fs';

interface SurveyResponse{
    tooExpensive: number;
    expensive: number;
    tooCheap: number;
    cheap: number;
}

class PsmAnalysis{ 
    public responses: SurveyResponse[] = [];

    // converting text to numbers
    private parsePrice(values: string): number{
        const price = parseFloat(values.replace(/[^\d.-]/g,''));
        return isNaN(price) ? 0 : price;
    }

    public loadFormCSV(filename : string): void{
        try{
            const CsvData = fs.readFileSync(filename,'utf-8');
            const lines = CsvData.trim().split('\n');

            console.log (`Found ${lines.length -1} in survey response`);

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
                        response.tooCheap > 0 &&
                        response.cheap > 0) {
                            this.responses.push(response);
                        }
                }
            }
        }catch (error){
            console.error ('Error reading CSV file : ', error);
            console.log ('Please make sure PSMrawdata. csv');
            process.exit(1);
        }
    }
    public analyze (): void {
        if (this.responses.length === 0){
            console.error('No data to analyze!');
            return;
        }
        console.log (`\n === PSM Analysis ===`);

        const tooExpensivePrices = this.responses.map(r => r.tooExpensive).sort((a,b)=> a -b);
        const expensivePrices = this.responses.map(r => r.expensive).sort((a,b)=> a -b);
        const tooCheapPrices = this.responses.map(r => r.tooCheap).sort((a,b)=> a-b);
        const cheapPrices = this.responses.map(r => r.cheap).sort((a,b) => a-b);

        const getMedian = (arr: number[]) => {
            const mid = Math.floor(arr.length / 2);
            return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
        };

        const maximumPrice = getMedian(tooExpensivePrices);
        const compromisePrice = getMedian(expensivePrices);
        const idealPrice = getMedian(cheapPrices);
        const minimumPrice = getMedian(tooCheapPrices);

        console.log(`Maximum Price : ${Math.round(maximumPrice).toLocaleString()} yen`);
        console.log (`Compromise Price : ${Math.round(compromisePrice). toLocaleString()} yen`);
        console.log(` Ideal Price ${Math.round(idealPrice).toLocaleString()} yen`);
        console.log(`Minimum Price ${Math.round(minimumPrice).toLocaleString()} yen`);
    }

}

function main(): void{
    const analyzer = new PsmAnalysis();

    analyzer.loadFormCSV('PSMrawdata.csv');

    analyzer.analyze();

    console.log(`\n Analysis Completed!`);
}

main();
