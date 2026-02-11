import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class LiloBestExplorerEver extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '174_FAB',
            internalName: 'lilo_best explorer ever',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[COME ON, PEOPLE, LET\'S MOVE] When you play this character, your other characters gain Challenger +2 this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.getPlayCharacters().filter((c) => c !== context.source),
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 })
            }))
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[GO GET \'EM] Whenever this character quests, chosen Alien character gains Challenger +2 and "This character can challenge ready characters" this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Alien),
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                        AbilityHelper.ongoingEffects.canAttackReadyCharacters()
                    ]
                }))
            }
        });
    }
}
