import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Singer> 3 (This character counts as cost 3 to sing songs.) \Band Loyalty\ This character can't sing songs without <Sing Together>.

export default class MeilinLeeLeadVocalist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '7_ATV',
            internalName: 'meilin lee_lead vocalist',
        };
    }
}
