import { getTestBed, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';
import { of } from 'rxjs';
import { SvgIconRegistryService } from 'angular-svg-icon';
import { provideNoopAnimations } from '@angular/platform-browser/animations';


getTestBed().initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideNoopAnimations(),
      {
        provide: ActivatedRoute,
        useValue: {
          snapshot: { paramMap: convertToParamMap({}), queryParamMap: convertToParamMap({}) },
          paramMap: of(convertToParamMap({})),
          queryParamMap: of(convertToParamMap({})),
          params: of({}),
          queryParams: of({}),
        },
      },
      {
        provide: SvgIconRegistryService,
        useValue: {
          loadSvg: () => of(''),
          getSvgByName: () => of(''),
        },
      },
    ],
  });
});
