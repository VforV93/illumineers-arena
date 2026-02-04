import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TinkerBellGiantFairy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '193_TFC',
            internalName: 'tinker bell_giant fairy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ROCK THE BOAT] When you play this character, deal 1 damage to each opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => {
                return { amount: 1, target: context.player.opponent.getPlayCharacters({ arena: ZoneName.Character }) };
            })
        });

        registrar.addTriggeredAbility({
            title: '[PUNY PIRATE!] During your turn, whenever this character banishes another character in a challenge, you may deal 2 damage to chosen opposing character.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer && event.isDefeatedByAttacker && DefeatCardSystem.defeatSourceCard(event) === context.source && event.defeatSource.attack.targets[0]?.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                canChooseNoCards: true,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
            }),
        });
    }
}


