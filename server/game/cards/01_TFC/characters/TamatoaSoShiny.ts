import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WHAT HAVE WE HERE? When you play this character and whenever he quests, you may return an item card from your discard to your hand. GLAM This character gets +1 {L} for each item you have in play.
// flavor_text: Watch me dazzle like a diamond in the rough!

export default class TamatoaSoShiny extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '159_TFC',
            internalName: 'tamatoa_so shiny!',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[WHAT HAVE WE HERE?]',
            text: 'When you play this character and whenever he quests, you may return an item card from your discard to your hand.'
        });

        registrar.addWhenPlayedAbility({
            title: '[WHAT HAVE WE HERE?] When you play this character, you may return an item card from your discard to your hand.',
            hideFromPanel: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[WHAT HAVE WE HERE?] Whenever this character quests, you may return an item card from your discard to your hand.',
            hideFromPanel: true,
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });

        registrar.addConstantAbility({
            title: '[GLAM] This character gets +1 <LORE> for each item you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => ({
                strength: 0,
                willpower: 0,
                lore: context.source.controller.getPlayItems().length,
                moveCost: 0,
                singerValue: 0,
            })),
        });
    }
}
