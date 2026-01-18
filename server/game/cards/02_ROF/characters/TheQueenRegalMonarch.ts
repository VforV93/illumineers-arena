import { CharacterCard } from '../../../core/card/CharacterCard';


export default class TheQueenRegalMonarch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '27_ROF',
            internalName: 'the queen_regal monarch',
        };
    }
}
