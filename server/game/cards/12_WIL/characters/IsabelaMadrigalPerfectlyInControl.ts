import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Feel Better\ When you play this character and whenever she quests, you may move all damage from chosen character of yours to this character. \Self-Care\ At the end of your turn, you may remove all damage from this character.

export default class IsabelaMadrigalPerfectlyInControl extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_WIL',
            internalName: 'isabela madrigal_perfectly in control',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // Feel Better is one printed ability with two trigger conditions. Display it as a single
        // panel entry; the two registered triggers below carry the actual mechanics and are hidden
        // from the panel via `hideFromPanel: true`.
        this.addPrintedTextAbility({
            name: '[Feel Better]',
            text: 'When you play this character and whenever she quests, you may move all damage from chosen character of yours to this character.'
        });

        registrar.addWhenPlayedAbility({
            title: '[Feel Better] When you play this character, you may move all damage from chosen character of yours to this character.',
            hideFromPanel: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.moveDamage((context) => ({
                    amountToDistribute: context.target?.isCharacter() ? context.target.damage : 1,
                    target: context.target,
                    canDistributeLess: false,
                    canChooseNoTargets: false,
                    maxTargets: 1,
                    destinationTarget: context.source,
                })),
            },
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[Feel Better] Whenever this character quests, you may move all damage from chosen character of yours to this character.',
            hideFromPanel: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.moveDamage((context) => ({
                    amountToDistribute: context.target?.isCharacter() ? context.target.damage : 1,
                    target: context.target,
                    canDistributeLess: false,
                    canChooseNoTargets: false,
                    maxTargets: 1,
                    destinationTarget: context.source,
                })),
            },
        });

        registrar.addTriggeredAbility({
            title: '[Self-Care] At the end of your turn, you may remove all damage from this character.',
            optional: true,
            when: {
                onRoundEnded: (_event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner &&
                    context.source.damage > 0,
            },
            immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({ target: context.source, amount: context.source.damage, isRemoving: true })),
        });
    }
}
