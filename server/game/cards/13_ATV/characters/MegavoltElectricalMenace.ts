import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Force Field\ While you have no cards in your hand, this character gains <Resist> +2. (Damage dealt to them is reduced by 2.)
// flavor_text: “This guy's a real live wire!” —Launchpad

export default class MegavoltElectricalMenace extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '186_ATV',
            internalName: 'megavolt_electrical menace',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Force Field] While you have no cards in your hand, this character gains Resist +2.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.hand.length === 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
        });
    }
}
