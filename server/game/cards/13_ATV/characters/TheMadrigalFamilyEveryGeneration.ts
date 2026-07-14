import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Madrigal Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your Madrigal characters.) \Family Blessings\ Once during your turn, whenever you remove 1 or more damage from one of your characters, put the top card of your deck into your inkwell facedown and exerted.

export default class TheMadrigalFamilyEveryGeneration extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '30_ATV',
            internalName: 'the madrigal family_every generation',
        };
    }
}
