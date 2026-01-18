import { CharacterCard } from '../../../core/card/CharacterCard';


export default class BasilPerceptiveInvestigator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '140_ROF',
            internalName: 'basil_perceptive investigator',
        };
    }
}
