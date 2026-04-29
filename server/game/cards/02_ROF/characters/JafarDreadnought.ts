import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 2 (You may pay 2 to play this on top of one of your characters named Jafar.) NOW WHERE WERE WE? During your turn, whenever this character banishes another character in a challenge, you may draw a card.

export default class JafarDreadnought extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '183_ROF',
            internalName: 'jafar_dreadnought',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NOW WHERE WERE WE?] During your turn, whenever this character banishes another character in a challenge, you may draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.source.controller === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
        });
    }
}
