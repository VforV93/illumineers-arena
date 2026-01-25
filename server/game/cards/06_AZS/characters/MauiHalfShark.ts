import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MauiHalfShark extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '124_AZS',
            internalName: 'maui_half-shark'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WAYFINDING] Whenever you play an action, gain 1 lore.',
            when: {
                onCardPlayed: (event, context) => event.card.controller === context.source.controller && event.card.isAction()
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
        });

        registrar.addTriggeredAbility({
            title: '[CHEEEEHOOOO!] Whenever this character challenges another character, you may return an action card from your discard to your hand.',
            when: {
                onAttackDeclared: (event, context) => event.attack.attacker === context.source && event.attack.targets[0].isCharacter()
            },
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 1,
                cardTypeFilter: CardType.Action,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}