import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

// rules_text: LOSE SOMETHING? When this character is challenged and banished, banish the challenging character.
// flavor_text: You may have noticed that I'm not all there myself.

export default class CheshireCatNotAllThere extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '71_TFC',
            internalName: 'cheshire cat_not all there',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOSE SOMETHING?] When this character is challenged and banished, banish the challenging character.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    !!DefeatCardSystem.defeatSourceCard(event),
            },
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                target: DefeatCardSystem.defeatSourceCard(context.event)
            })),
        });
    }
}
