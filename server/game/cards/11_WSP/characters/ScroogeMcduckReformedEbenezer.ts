import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { EventName, KeywordName } from '../../../core/Constants';

export default class ScroogeMcduckReformedEbenezer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '152_WSP',
            internalName: 'scrooge mcduck_reformed ebenezer'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SPREADING JOY] When you play this character, you may put a card from the top of your deck facedown under each of your other characters. If you do, those characters gain Ward until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.putCardUnder((context) => {
                return { target: context.source.owner.getPlayCharacters().filter((character) => character.uuid !== context.source.uuid) };
            }),
            ifYouDo: (ifYouDoContext) => {
                const putUnderEvents = ifYouDoContext.events.filter(
                    (e) => e.name === EventName.OnPutCardUnder && e.isResolvedOrReplacementResolved
                );
                const hosts = putUnderEvents.map((e) => e.card).filter(Boolean);

                return {
                    title: 'They gain Ward until your next turn',
                    thenCondition: () => hosts.length > 0,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        target: hosts,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward })
                    })
                };
            }

        });
    }
}