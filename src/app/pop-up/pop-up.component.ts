import { Component, ElementRef, inject, ViewChild, viewChild } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { CommonName } from '../services/common.service';

@Component({
    selector: 'app-pop-up',
    imports: [ReactiveFormsModule],
    templateUrl: './pop-up.component.html',
    styleUrl: './pop-up.component.css'
})
export class PopUpComponent {

    private fb = inject(FormBuilder);

    popupForm = new  FormGroup({
        name: new FormControl('', Validators.required)
    });

    @ViewChild('close') closeBtn!: ElementRef<HTMLButtonElement>;
    
    onSubmit(){
        const name = this.popupForm.get('name')?.value;
        if(name) localStorage.setItem('name', name);
        this.closeBtn.nativeElement.click();
    }

}