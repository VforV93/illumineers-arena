// rules_text: I'M WARNING YOU! During your turn, whenever one of your characters banishes a character in a challenge, you may deal 1 damage to chosen character.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class YzmaUnjustlyTreated extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '184_SSK',
            internalName: 'yzma_unjustly treated',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I\'M WARNING YOU!] During your turn, whenever one of your characters banishes a character in a challenge, you may deal 1 damage to chosen character.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event)?.owner === context.source.owner &&
                    event.defeatSource.attack.targets[0]?.isCharacter()
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
            }
        });
    }
}
