import { health_v4 } from '@googleapis/health';

export class GoogleHealthClient {
    health: health_v4.Health;
    
    constructor(health: health_v4.Health) {
        this.health = health;
    }

    async retrieveWeightAndBodyFat(date: Date) {

        const weightResult = this.health.users.dataTypes.dataPoints.list({
            parent: "users/me/dataTypes/weight",
            filter: this.buildFilterString("weight"),
        }).catch((error) => console.error(error));

        const bodyFatResult = this.health.users.dataTypes.dataPoints.list({
            parent: "users/me/dataTypes/body-fat",
            filter: this.buildFilterString("body_fat"),
        }).catch((error) => console.error(error));     
        return [ weightResult, bodyFatResult];  
    }

    buildFilterString(dataType: string) {
        // 1. Get today's date string (YYYY-MM-DD) in Boston's timezone
        const bostonDate = new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/New_York",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date());

        // 2. Append midnight wall-clock time for Google Health civil_time
        const civilMidnight = `${bostonDate}T00:00:00`;
        return dataType + `.sample_time.civil_time >= "${civilMidnight}"`;
    }
}