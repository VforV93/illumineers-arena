import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Get Outta Here!\ When you play this character, put chosen character of yours into your inkwell facedown and exerted. \Devious Plan\ At the end of your turn, if all cards in your inkwell are exerted, gain 1 lore.

export default class RandallBoggsScarySmart extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_ATV',
            internalName: 'randall boggs_scary smart',
        };
    }
}
