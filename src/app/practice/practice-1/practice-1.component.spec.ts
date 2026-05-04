import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Practice1Component } from './practice-1.component';

describe('Practice1Component', () => {
  let component: Practice1Component;
  let fixture: ComponentFixture<Practice1Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Practice1Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Practice1Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
