import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { ApiServicesService } from '../services/api-services.service';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-weather',
    imports: [DatePipe],
    templateUrl: './weather.component.html',
    styleUrl: './weather.component.css'
})

export class WeatherComponent implements OnInit, OnDestroy {

    constructor(public apiServices:ApiServicesService) { }

    math = Math;

    isLoaded = signal(false);
    isWeather = signal(false);

    currentTime = signal(new Date());
    private timerId: any;

    weather = signal<any>(null);
    error = signal<string|null>(null);

    ngOnInit(): void {
        this.getLocation();
        this.timerId = setInterval(() => {
            this.currentTime.set(new Date());
        }, 1000);

        setTimeout(()=>{
            this.isLoaded.set(true);
        },100);
    }
    
    ngOnDestroy(): void {
        if (this.timerId) {
            clearInterval(this.timerId);
        }
    }

    getLocation(){
        console.log("loading weather...");
        if(!navigator.geolocation){
            this.error.set("unable to load!!");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (location)=>{
                this.getWeather(location.coords.latitude, location.coords.longitude);
            },(error)=>{
                this.error.set("Permission denied.");
            }
        );
    }

    getWeather(latitude:number, longitude:number){
        this.apiServices.weatherAPI(latitude,longitude).subscribe(response=>{
            this.weather.set(response);
            this.isWeather.set(true);
        });
    }

}
