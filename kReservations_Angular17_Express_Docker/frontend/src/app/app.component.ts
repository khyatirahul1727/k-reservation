import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="container">
    <h1>kReservations</h1>
    <hr>
    <p>Pick a date/time between July 24 and July 31, 2025.</p>
    <div class = "mainBlock">
      <div style="flex:1" *ngIf="config">
        <ng-container [ngSwitch]="step()">
          <div *ngSwitchCase="0" class="details">
            <h3>1. Date & Time</h3>
            <label><span>Date:</span>
              <select name="date"[(ngModel)]="selection.date" (change)="checkAvailability()" required>
              <option *ngFor="let d of config.dates" [value]="d">{{d}}</option>
              </select>
            </label>
            <div style="height:8px"></div>
            <label><span>Time:</span>
              <select name="time" [(ngModel)]="selection.time" (change)="checkAvailability()" required>
                <option *ngFor="let t of config.times" [value]="t">{{t}}</option>
              </select>
            </label>
            <div style="height:8px"></div>
            <label><span>Party size:</span><input name="party size" type="number" min="1" max="12" [(ngModel)]="selection.partySize" (change)="checkAvailability()" placeholder="Number of People" required /></label><br/>
            <div style="margin-top:12px"><button (click)="next()" >Next</button></div>
          </div>

          <form #step1Form="ngForm" *ngSwitchCase="1" class="details">
            <h3>2. Contact Details</h3>
            <div *ngIf="step1Form.invalid && step1Form.touched" style="color: #A34A4A; margin-top: 10px;">
              Please fill all the required details (*).
            </div>
            <label><span>*Name:</span><input name="name"[(ngModel)]="selection.name" placeholder= "e.g. Jane Doe"required/></label>
            <div style="height:8px"></div>
            <label><span>Email:</span><input name="email" type="email" [(ngModel)]="selection.email"placeholder="e.g. abc@gmail.com"/></label><br/>
            <div style="height:8px"></div>
            <label><span>*Phone:</span><input name="number" type="tel"[(ngModel)]="selection.phone" placeholder="e.g. (111) 111 1111" required/></label>
            
            <div style="margin-top:12px"><button (click)="prev()">Back</button> <button (click)="next()" [disabled]="step1Form.invalid">Next</button></div>
          </form>

          <div *ngSwitchCase="2" class="details">
            <h3>3. Party & Region</h3>
            <label><span>*Region:</span>
              <select name="region" [(ngModel)]="selection.region" (change)="checkAvailability()" required>
                <option *ngFor="let k of regionKeys()" [value]="k">{{config.regions[k].name}}</option>
              </select>
            </label><br/>
            <div style="height:8px"></div>
            <label><span>Children:</span><input type="number" min="0" max="12" [(ngModel)]="selection.children" (change)="checkAvailability()" placeholder="Number of Children"/></label><br/>
            <div style="height:8px"></div>
            <label><span>Smoking wanted:</span><input type="checkbox" [(ngModel)]="selection.smoking" (change)="checkAvailability()"/></label><br/>
            <div style="height:8px"></div>
            <label><span>Birthday celebration:</span><input type="checkbox" [(ngModel)]="selection.birthday" /></label><br/>
            <div *ngIf="selection.birthday"><label>Birthday person name (optional): <input [(ngModel)]="selection.birthdayName" /></label></div>
            <div style="margin-top:12px"><button (click)="prev()">Back</button> <button (click)="next()">Next</button></div>
          </div>

          <div *ngSwitchCase="3" class="details">
            <h3>4. Review</h3>
            <div>
              <p><b>Date:</b> {{selection.date}} <b>Time:</b> {{selection.time}}</p>
              <p><b>Name:</b> {{selection.name}} <b>Email:</b> {{selection.email}} <b>Phone:</b> {{selection.phone}}</p>
              <p><b>Party:</b> {{selection.partySize}} (children: {{selection.children}})</p>
              <p><b>Region:</b> {{config.regions[selection.region].name}}</p>
              <p><b>Smoking:</b> {{selection.smoking ? 'Yes':'No'}} <b>Birthday:</b> {{selection.birthday ? 'Yes':'No'}} {{selection.birthdayName ? '(' + selection.birthdayName + ')' : ''}}</p>
            </div>
            <div style="margin-top:12px">
              <button (click)="prev()">Back</button>
              <button (click)="confirmReservation()" [disabled]="!avail?.ok">Confirm Reservation</button>
            </div>
            <pre *ngIf="message" style="color:red">{{message}}</pre>
          </div>

          <div *ngSwitchCase="4" class="details">
            <h3>5. Confirmation</h3>
            <div class="confirmation">
              <p>Reservation confirmed! Details below:</p>
              <p>Confirmation ID: {{reservation.id}}</p>
              <hr>
              <p>Date & Time: {{reservation.date}} at {{reservation.time}}</p>
              <p>Reserved for: {{reservation.name}}</p>
              <p>Contact: {{reservation.phone}} ({{reservation.email}})</p>
              <p>Party Size: {{reservation.partySize}} people (Children: {{reservation.children}})</p>
              <p>Region: {{config.regions[reservation.region]?.name}}</p>
              <p>Smoking: {{reservation.smoking ? 'Yes' : 'No'}}</p>
              <p>Birthday: {{reservation.birthday ? 'Yes' + (reservation.birthdayName ? ' (' + reservation.birthdayName + ')' : '') : 'No'}}</p>
            </div>
            <div style="margin-top:12px"><button (click)="reset()">Make another</button></div>
          </div>
        </ng-container>
      </div>

      <div style="flex:1; padding-left:20px" class="availability">
        <h3>Your Details</h3>
        <p><span class="status" [style.color]="avail && avail.ok ? '#68A38E':'#A34A4A'">{{avail && avail.ok ? 'Status: Available':'Status: Not available'}}</span></p>
        <ul *ngIf="avail && avail.errors"><li *ngFor="let e of avail.errors">{{e}}</li></ul>
        <div *ngIf="avail && avail.alternatives && avail.alternatives.length">
          <h5>Alternatives</h5>
          <ul><li *ngFor="let a of avail.alternatives"><button (click)="applyAlternative(a.region)">{{a.name}}</button></li></ul>
        </div>
        <hr>
        <p>Change number of people</p>
        <button (click)="changeParty(1)">+</button><span class="quickactn"> {{selection.partySize}} </span><button (click)="changeParty(-1)">-</button>
        <div class="selection">
        <h4>SUMMARY</h4>
        <ul>
        <li>Name: {{selection.name}}</li>
        <li>Date and Time: {{selection.date}} at {{selection.time}}</li>
        <li>Email: {{selection.email}}</li>
        <li>Phone: {{selection.phone}}</li>
        </ul>
        </div>
      </div>
    </div>
  </div>
  `
})
export class AppComponent {
  config: any = null;
  step = signal(0);
  selection: any = {
    date: '2025-07-24',
    time: '18:00',
    name: '',
    email: '',
    phone: '',
    partySize: 2,
    region: 'main',
    children: 0,
    smoking: false,
    birthday: false,
    birthdayName: ''
  };
  avail: any = { ok:true };
  message = '';
  reservation: any = null;
  poll: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get('/api/config').subscribe((c:any)=>{
      this.config = c;
      this.checkAvailability();
      this.poll = setInterval(()=> this.checkAvailability(), 5000);
    }, err=>{ console.error(err); });
  }

  next(){ this.step.set(Math.min(4, this.step()+1)); }
  prev(){ this.step.set(Math.max(0, this.step()-1)); }
  reset(){ this.step.set(0); this.selection = { date:'2025-07-24', time:'18:00', name:'', email:'', phone:'', partySize:2, region:'main', children:0, smoking:false, birthday:false, birthdayName:'' }; this.avail={ok:true}; this.message=''; this.reservation=null; }

  regionKeys(){ return this.config ? Object.keys(this.config.regions) : []; }

  checkAvailability(){
    this.http.post('/api/check', this.selection).subscribe((r:any)=> this.avail = r, err=> { console.error(err); this.avail = { ok:false, errors:['Failed to contact backend'] }; });
  }

  applyAlternative(region:string){ this.selection.region = region; this.checkAvailability(); }

  changeParty(delta:number){ this.selection.partySize = Math.max(1, Math.min(12, this.selection.partySize+delta)); this.checkAvailability(); }

  confirmReservation(){
    this.message = '';
    this.http.post('/api/reservations', this.selection).subscribe((res:any)=>{
      this.reservation = res.reservation;
      this.step.set(4);
    }, err=>{
      console.error(err);
      if (err.error) this.message = JSON.stringify(err.error);
      else this.message = 'Failed to confirm reservation';
    });
  }
}
