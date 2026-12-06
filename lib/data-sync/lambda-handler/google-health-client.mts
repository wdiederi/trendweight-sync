import { google } from 'googleapis';


export class GoogleHealthClient {
    health: google.health_v4.Health;
    
    constructor() {
        this.health = google.health("v4")
    }

    retrieveWeightAndBodyFat(date: Date) {
        health.users.dataTypes.dataPoints.list({
            parent: "user/me/dataTypes/weight/"
        })
    }
}