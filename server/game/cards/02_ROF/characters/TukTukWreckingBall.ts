import { CharacterCard } from '../../../core/card/CharacterCard';


export default class TukTukWreckingBall extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '128_ROF',
            internalName: 'tuk tuk_wrecking ball',
        };
    }
}
