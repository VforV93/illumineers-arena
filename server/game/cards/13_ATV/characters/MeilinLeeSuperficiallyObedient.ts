import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Newfound Confidence\ When you shift a character on top of her, this character gains <Evasive> until the start of your next turn. (Only characters with Evasive can challenge them.)

export default class MeilinLeeSuperficiallyObedient extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '44_ATV',
            internalName: 'meilin lee_superficially obedient',
        };
    }
}
