import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})

export class ApiServicesService {

    private http = inject(HttpClient);

    // weather api
    weatherAPI(latitude:number, longitude:number){
        const apiKey = "02e53db0d3a1e238758d112dec73fb72";
        return this.http.get(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`);
    }


}
