import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Fearsome Glare\ When you play this character, you may exert all cards in your inkwell. \Riled Up\ While all cards in your inkwell are exerted, this character gains <Rush>. (They can challenge the turn they're played.)

export default class SulleyProtectiveMonster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '128_ATV',
            internalName: 'sulley_protective monster',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Fearsome Glare] When you play this character, you may exert all cards in your inkwell.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({ target: context.player.inkwell })),
        });

        registrar.addConstantAbility({
            title: '[Riled Up] While all cards in your inkwell are exerted, this character gains Rush.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.inkwell.length > 0 && context.source.controller.inkwell.every((c) => c.exerted),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Rush),
        });
    }
}
