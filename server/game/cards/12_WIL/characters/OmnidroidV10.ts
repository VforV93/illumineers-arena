import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: <Shift> 4 {I} (You may pay 4 {I} to play this on top of one of your characters named Omnidroid.) \Electro-Armor\ While there's a card under this character, it gains <Resist> +2. (Damage dealt to them is reduced by 2.)

export default class OmnidroidV10 extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '190_WIL',
            internalName: 'omnidroid_v.10',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Electro-Armor] While there\'s a card under this character, it gains Resist +2.',
            condition: (context) => context.source.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
        });
    }
}
