import { TestBed } from '@angular/core/testing';

import { TravelRequest } from './travel-request';

describe('TravelRequest', () => {
  let service: TravelRequest;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TravelRequest);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
