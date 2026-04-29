import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Aladdin.) DARING EXPLOIT During your turn, whenever this character banishes another character in a challenge, you gain 2 lore and each opponent loses 2 lore.

export default class AladdinHeroicOutlaw extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '104_TFC',
            internalName: 'aladdin_heroic outlaw',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[DARING EXPLOIT] During your turn, whenever this character banishes another character in a challenge, you gain 2 lore and each opponent loses 2 lore.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.simultaneous((context) => [
                AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 2,
                    type: GainLoreType.Other,
                }),
                AbilityHelper.immediateEffects.gainLore({
                    loreAmount: -2,
                    type: GainLoreType.Other,
                    target: context.player.opponent,
                }),
            ]),
        });
    }
}
