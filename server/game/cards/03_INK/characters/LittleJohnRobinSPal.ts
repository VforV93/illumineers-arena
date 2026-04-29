import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Bodyguard (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.) DISGUISED During your turn, this character gains Evasive. (They can challenge characters with Evasive.)

export default class LittleJohnRobinSPal extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '179_INK',
            internalName: 'little john_robin\'s pal',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DISGUISED] During your turn, this character gains Evasive.',
            condition: (context) => context.source.controller === context.game.actionPhaseActivePlayer,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
