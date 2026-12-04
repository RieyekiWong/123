import {terminalFixture} from './chapter-five-fixtures.mjs';
import {submitMatthew} from './matthew-model.js';
export function chapterSixFixture(){
 const s=terminalFixture();Object.assign(s.matthew.draft,{month:'6',day:'2',missingEvidence:'gas-station-tape',recipientSurname:'price',recipientGiven:'alan',withdrawalSurname:'cole',withdrawalGiven:'brian',busOwner:'lake-facilities',assistedRite:'technological-baptism'});
 return {...submitMatthew(s).state,app:'casebook',doc:null,casebookChapter:6};
}
export const correctVeraAnswers={company:'black-pine',personSurname:'harris',personGiven:'peter',helperSurname:'reed',helperGiven:'matthew',approverSurname:'price',approverGiven:'alan'};
export const correctHotelAnswers={destination:'hotel',orderSurname:'price',orderGiven:'alan',chiefSurname:'dylan',chiefGiven:'stephen'};
